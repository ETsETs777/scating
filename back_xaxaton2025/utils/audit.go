package utils

import (
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

// AuditLog записывает критичные действия для аудита (без паролей и токенов).
func AuditLog(action string, c *gin.Context, fields ...zap.Field) {
	logger := GetLogger()
	base := []zap.Field{
		zap.String("audit_action", action),
		zap.String("client_ip", c.ClientIP()),
		zap.String("path", c.Request.URL.Path),
		zap.String("method", c.Request.Method),
	}
	if userID, exists := c.Get("userID"); exists {
		if uid, ok := userID.(uuid.UUID); ok && uid != uuid.Nil {
			base = append(base, zap.String("user_id", uid.String()))
		}
	}
	all := append(base, fields...)
	logger.Info("audit", all...)
}
