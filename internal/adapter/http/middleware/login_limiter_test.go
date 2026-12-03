package middleware

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestLoginLimiter_Lockout(t *testing.T) {
	limiter := NewLoginLimiter(3, 50*time.Millisecond, 100*time.Millisecond)

	ip := "198.51.100.5"

	// Initially allowed
	allowed, _ := limiter.CheckAllowed(ip)
	assert.True(t, allowed)

	// Attempt 1: fail
	assert.False(t, limiter.RecordFailure(ip))
	allowed, _ = limiter.CheckAllowed(ip)
	assert.True(t, allowed)

	// Attempt 2: fail
	assert.False(t, limiter.RecordFailure(ip))
	allowed, _ = limiter.CheckAllowed(ip)
	assert.True(t, allowed)

	// Attempt 3: fail -> now locked out!
	assert.True(t, limiter.RecordFailure(ip))
	allowed, rem := limiter.CheckAllowed(ip)
	assert.False(t, allowed)
	assert.Greater(t, rem, time.Duration(0))

	// Wait for lockout duration to elapse
	time.Sleep(60 * time.Millisecond)
	allowed, _ = limiter.CheckAllowed(ip)
	assert.True(t, allowed)

	// Record success resets count
	limiter.RecordFailure(ip)
	limiter.RecordSuccess(ip)
	allowed, _ = limiter.CheckAllowed(ip)
	assert.True(t, allowed)
}

func TestLoginLimiter_MiddlewareNeutral429(t *testing.T) {
	limiter := NewLoginLimiter(1, time.Minute, time.Minute)
	ip := "198.51.100.77"
	limiter.RecordFailure(ip)

	h := limiter.Middleware(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))

	req := httptest.NewRequest(http.MethodPost, "/api/auth/login", nil)
	req.RemoteAddr = ip + ":12345"
	w := httptest.NewRecorder()
	h.ServeHTTP(w, req)

	assert.Equal(t, http.StatusTooManyRequests, w.Code)
	var body struct {
		Error struct {
			Code    string `json:"code"`
			Message string `json:"message"`
		} `json:"error"`
	}
	require.NoError(t, json.Unmarshal(w.Body.Bytes(), &body))
	assert.Equal(t, "too_many_attempts", body.Error.Code)
	assert.Equal(t, "Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau.", body.Error.Message)
}
