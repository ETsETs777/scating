package utils

import (
	"strings"

	"github.com/microcosm-cc/bluemonday"
)

var strictPolicy = bluemonday.StrictPolicy()

// SanitizeUserContent удаляет HTML-теги и опасные конструкции (XSS-защита).
// Используется для сообщений, комментариев и описаний.
func SanitizeUserContent(s string) string {
	if s == "" {
		return ""
	}
	s = strings.TrimSpace(s)
	return strictPolicy.Sanitize(s)
}
