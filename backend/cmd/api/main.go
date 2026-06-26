package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"os"
	"strings"
	"time"
)

// config holds runtime configuration resolved from environment variables.
type config struct {
	port       string // port the HTTP server listens on
	ollamaURL  string // base URL of the Ollama instance, e.g. http://host.docker.internal:11434
	model      string // Ollama model name to use for generation
	httpClient *http.Client
}

func loadConfig() config {
	port := getenv("PORT", "8080")
	ollamaURL := strings.TrimRight(getenv("OLLAMA_BASE_URL", "http://host.docker.internal:11434"), "/")
	model := getenv("OLLAMA_MODEL", "llama3")

	return config{
		port:      port,
		ollamaURL: ollamaURL,
		model:     model,
		httpClient: &http.Client{
			Timeout: 3 * time.Minute, // generation can take a while on CPU
		},
	}
}

func getenv(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return fallback
}

// improveRequest is the API contract for POST /api/improve.
type improveRequest struct {
	Text string `json:"text"`
	Tone string `json:"tone"` // optional: "info" (default) or "highlight"
}

// improveResponse is returned to the caller.
type improveResponse struct {
	Improved string `json:"improved"`
	Model    string `json:"model"`
}

// ollamaGenerateRequest maps to Ollama's POST /api/generate payload.
type ollamaGenerateRequest struct {
	Model    string `json:"model"`
	Prompt   string `json:"prompt"`
	System   string `json:"system"`
	Stream   bool   `json:"stream"`
	Options  map[string]any `json:"options,omitempty"`
}

// ollamaGenerateResponse maps to the relevant fields of Ollama's response.
type ollamaGenerateResponse struct {
	Response string `json:"response"`
	Error    string `json:"error"`
}

func main() {
	cfg := loadConfig()

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", healthz)
	mux.HandleFunc("POST /api/improve", cfg.improveHandler)

	srv := &http.Server{
		Addr:              ":" + cfg.port,
		Handler:           mux,
		ReadHeaderTimeout: 10 * time.Second,
	}

	slog.Info("starting linkedin-ai backend",
		"addr", srv.Addr,
		"ollama_url", cfg.ollamaURL,
		"model", cfg.model)

	if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		slog.Error("server failed", "error", err)
		os.Exit(1)
	}
}

// healthz is a simple liveness probe.
func healthz(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write([]byte(`{"status":"ok"}`))
}

// improveHandler receives a plain text, asks Ollama to craft a more polished,
// buzzword-aware LinkedIn text and returns the result.
func (c *config) improveHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req improveRequest
	if err := json.NewDecoder(io.LimitReader(r.Body, 1<<16)).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}

	text := strings.TrimSpace(req.Text)
	if text == "" {
		writeError(w, http.StatusBadRequest, "field 'text' must not be empty")
		return
	}

	prompt := buildPrompt(text, req.Tone)
	system := buildSystemPrompt(req.Tone)

	result, err := c.generate(r.Context(), system, prompt)
	if err != nil {
		slog.Error("ollama generation failed", "error", err)
		writeError(w, http.StatusBadGateway, "Ollama request failed: "+err.Error())
		return
	}

	resp := improveResponse{
		Improved: result,
		Model:    c.model,
	}
	_ = json.NewEncoder(w).Encode(resp)
}

// generate calls Ollama's /api/generate endpoint with stream disabled.
func (c *config) generate(ctx context.Context, system, prompt string) (string, error) {
	payload := ollamaGenerateRequest{
		Model:  c.model,
		Prompt: prompt,
		System: system,
		Stream: false,
		Options: map[string]any{
			"temperature": 0.7,
		},
	}

	body, err := json.Marshal(payload)
	if err != nil {
		return "", fmt.Errorf("marshal request: %w", err)
	}

	url := c.ollamaURL + "/api/generate"
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(body))
	if err != nil {
		return "", fmt.Errorf("build request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return "", fmt.Errorf("call ollama: %w", err)
	}
	defer resp.Body.Close()

	raw, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return "", fmt.Errorf("read ollama response: %w", err)
	}

	if resp.StatusCode >= 400 {
		return "", fmt.Errorf("ollama returned %d: %s", resp.StatusCode, truncate(string(raw), 500))
	}

	var gen ollamaGenerateResponse
	if err := json.Unmarshal(raw, &gen); err != nil {
		return "", fmt.Errorf("decode ollama response: %w", err)
	}
	if gen.Error != "" {
		return "", fmt.Errorf("ollama error: %s", gen.Error)
	}

	return strings.TrimSpace(gen.Response), nil
}

// buildSystemPrompt instructs the model about its role and constraints.
func buildSystemPrompt(tone string) string {
	base := `Du bist ein erfahrener Content-Editor für LinkedIn-Profile.
Deine Aufgabe ist es, einfache, rohe Texte in einen professionelleren, wirkungsvolleren
Text für den "Info"- bzw. "Highlights"-Bereich eines LinkedIn-Profils umzuwandeln.
Verwende angemessene, glaubwürdige Fach- und Schlagwörter (Buzzwords), vermeide aber
inhaltsleere Phrasen, leerer Hype und Übertreibungen. Behalte die Sprache des Originaltexts
bei (deutsch bleibt deutsch, englisch bleibt englisch usw.). Antworte ausschließlich mit dem
fertigen Text — ohne Einleitung, Erklärung, Anführungszeichen oder Markdown-Formatting.`

	if strings.EqualFold(strings.TrimSpace(tone), "highlight") {
		base += "\n\nLege den Fokus auf konkrete Errungenschaften, Wirkung und Mehrwert, " +
			"typisch für LinkedIn-Highlights."
	}

	return base
}

// buildPrompt wraps the user's raw text into a clear instruction.
func buildPrompt(text, tone string) string {
	label := "Info-Bereich"
	if strings.EqualFold(strings.TrimSpace(tone), "highlight") {
		label = "Highlights-Bereich"
	}
	return fmt.Sprintf("Wandle den folgenden Rohtext in einen professionelleren Text für den "+
		"%s eines LinkedIn-Profils um:\n\n%s", label, text)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(map[string]string{"error": msg})
}

func truncate(s string, n int) string {
	if len(s) <= n {
		return s
	}
	return s[:n] + "..."
}