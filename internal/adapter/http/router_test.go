package http

import (
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"labshop/internal/adapter/security/jwt"
	"labshop/internal/domain/user"
	"labshop/internal/infrastructure/config"
	"labshop/internal/usecase/port"
)

func TestRouter_HealthEndpoint(t *testing.T) {
	cfg := &config.Config{
		InstanceID: "test-node",
	}
	logger := slog.New(slog.NewJSONHandler(io.Discard, nil))
	router := NewRouter(cfg, logger, nil, nil)

	req := httptest.NewRequest(http.MethodGet, "/api/health", nil)
	w := httptest.NewRecorder()

	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusOK, w.Code)
	assert.NotEmpty(t, w.Header().Get("X-Request-Id"))
	assert.Equal(t, "test-node", w.Header().Get("X-Origin-Instance"))
	assert.NotEmpty(t, w.Header().Get("X-Origin-Time"))
	assert.Equal(t, "nosniff", w.Header().Get("X-Content-Type-Options"))
	assert.Equal(t, "no-referrer", w.Header().Get("Referrer-Policy"))
	assert.Equal(t, "DENY", w.Header().Get("X-Frame-Options"))

	var body map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &body)
	require.NoError(t, err)
	assert.Equal(t, "ok", body["status"])
}

func TestRouter_StaticServing(t *testing.T) {
	tempDir := t.TempDir()
	testFilePath := tempDir + "/hello.txt"
	require.NoError(t, os.WriteFile(testFilePath, []byte("hello static world"), 0644))

	cfg := &config.Config{
		InstanceID:  "test-node",
		ServeStatic: true,
		StaticDir:   tempDir,
	}
	logger := slog.New(slog.NewJSONHandler(io.Discard, nil))
	router := NewRouter(cfg, logger, nil, nil)

	// Test /static/hello.txt
	req := httptest.NewRequest(http.MethodGet, "/static/hello.txt", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	assert.Equal(t, http.StatusOK, w.Code)
	assert.Equal(t, "hello static world", w.Body.String())

	// Test /contents/hello.txt (alias for origin path testing)
	reqContents := httptest.NewRequest(http.MethodGet, "/contents/hello.txt", nil)
	wContents := httptest.NewRecorder()
	router.ServeHTTP(wContents, reqContents)
	assert.Equal(t, http.StatusOK, wContents.Code)
	assert.Equal(t, "hello static world", wContents.Body.String())
}

func TestRouter_TutorialScenariosEndpoint(t *testing.T) {
	cfg := &config.Config{
		InstanceID:          "test-node",
		CatalogCacheSeconds: 60,
	}
	logger := slog.New(slog.NewJSONHandler(io.Discard, nil))
	router := NewRouter(cfg, logger, nil, nil)

	// Test GET /api/tutorial/scenarios
	req := httptest.NewRequest(http.MethodGet, "/api/tutorial/scenarios", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	assert.Equal(t, http.StatusOK, w.Code)
	assert.Equal(t, "public, max-age=60", w.Header().Get("Cache-Control"))
	assert.NotEmpty(t, w.Header().Get("ETag"))

	var list []port.Scenario
	err := json.Unmarshal(w.Body.Bytes(), &list)
	require.NoError(t, err)
	assert.GreaterOrEqual(t, len(list), 23)

	// Test GET /api/tutorial/scenarios/C1
	reqC1 := httptest.NewRequest(http.MethodGet, "/api/tutorial/scenarios/C1", nil)
	wC1 := httptest.NewRecorder()
	router.ServeHTTP(wC1, reqC1)
	assert.Equal(t, http.StatusOK, wC1.Code)

	var s port.Scenario
	err = json.Unmarshal(wC1.Body.Bytes(), &s)
	require.NoError(t, err)
	assert.Equal(t, "C1", s.ID)

	// Test GET /tutorial/scenarios alias
	reqAlias := httptest.NewRequest(http.MethodGet, "/tutorial/scenarios", nil)
	wAlias := httptest.NewRecorder()
	router.ServeHTTP(wAlias, reqAlias)
	assert.Equal(t, http.StatusOK, wAlias.Code)
}

func TestRouter_OpenAPIDocsPermissions(t *testing.T) {
	logger := slog.New(slog.NewJSONHandler(io.Discard, nil))
	issuer := jwt.New("router-test-secret-key-at-least-32-chars")

	custToken, err := issuer.IssueToken(&user.User{ID: "u-c", Email: "c@lab.local", Role: user.RoleCustomer})
	require.NoError(t, err)
	admToken, err := issuer.IssueToken(&user.User{ID: "u-a", Email: "a@lab.local", Role: user.RoleAdmin})
	require.NoError(t, err)

	// 1. EnableDocs = false -> 404 even for admin
	routerDisabled := NewRouter(&config.Config{InstanceID: "test-node", EnableDocs: false}, logger, nil, nil, &BusinessHandlers{TokenIssuer: issuer})
	req := httptest.NewRequest(http.MethodGet, "/openapi.json", nil)
	req.Header.Set("Authorization", "Bearer "+admToken)
	w := httptest.NewRecorder()
	routerDisabled.ServeHTTP(w, req)
	assert.Equal(t, http.StatusNotFound, w.Code)

	// 2. EnableDocs = true -> 401 unauth, 403 customer, 200 admin
	routerEnabled := NewRouter(&config.Config{InstanceID: "test-node", EnableDocs: true}, logger, nil, nil, &BusinessHandlers{TokenIssuer: issuer})

	wUnauth := httptest.NewRecorder()
	routerEnabled.ServeHTTP(wUnauth, httptest.NewRequest(http.MethodGet, "/openapi.json", nil))
	assert.Equal(t, http.StatusUnauthorized, wUnauth.Code)

	reqCust := httptest.NewRequest(http.MethodGet, "/openapi.json", nil)
	reqCust.Header.Set("Authorization", "Bearer "+custToken)
	wCust := httptest.NewRecorder()
	routerEnabled.ServeHTTP(wCust, reqCust)
	assert.Equal(t, http.StatusForbidden, wCust.Code)

	reqAdm := httptest.NewRequest(http.MethodGet, "/openapi.json", nil)
	reqAdm.Header.Set("Authorization", "Bearer "+admToken)
	wAdm := httptest.NewRecorder()
	routerEnabled.ServeHTTP(wAdm, reqAdm)
	assert.Equal(t, http.StatusOK, wAdm.Code)
}

