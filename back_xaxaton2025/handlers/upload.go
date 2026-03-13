package handlers

import (
	"bytes"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"bekend/utils"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

type UploadHandler struct {
	logger *zap.Logger
}

func NewUploadHandler() *UploadHandler {
	return &UploadHandler{
		logger: utils.GetLogger(),
	}
}

func (h *UploadHandler) UploadImage(c *gin.Context) {
	file, err := c.FormFile("image")
	if err != nil {
		if err == http.ErrMissingFile {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Файл не найден. Убедитесь, что поле формы называется 'image' и файл был загружен"})
		} else {
			h.logger.Error("Ошибка при получении файла", zap.Error(err))
			c.JSON(http.StatusBadRequest, gin.H{"error": "Ошибка при обработке файла: " + err.Error()})
		}
		return
	}

	const maxSizeMB = 10
	if file.Size > int64(maxSizeMB*1024*1024) {
		errMsg := fmt.Sprintf("Размер файла не должен превышать %d МБ. Предпочтительные форматы: JPEG, PNG, GIF, WebP", maxSizeMB)
		h.logger.Warn("Загрузка аватара: превышен размер",
			zap.String("filename", file.Filename),
			zap.Int64("size", file.Size),
			zap.String("maxSizeMB", fmt.Sprintf("%d", maxSizeMB)),
			zap.String("allowedFormats", "jpg, jpeg, png, gif, webp"))
		c.JSON(http.StatusBadRequest, gin.H{"error": errMsg})
		return
	}

	if file.Size == 0 {
		errMsg := "Файл пустой. Минимальный размер: 1 байт. Предпочтительные форматы: JPEG, PNG, GIF, WebP"
		h.logger.Warn("Загрузка аватара: пустой файл", zap.String("filename", file.Filename))
		c.JSON(http.StatusBadRequest, gin.H{"error": errMsg})
		return
	}

	ext := strings.ToLower(filepath.Ext(file.Filename))
	allowedExts := []string{".jpg", ".jpeg", ".png", ".gif", ".webp"}
	allowed := false
	for _, e := range allowedExts {
		if ext == e {
			allowed = true
			break
		}
	}

	if !allowed {
		errMsg := "Недопустимый формат файла. Предпочтительные форматы: JPEG, PNG, GIF, WebP. Максимальный размер: 10 МБ"
		h.logger.Warn("Загрузка аватара: недопустимое расширение",
			zap.String("filename", file.Filename),
			zap.String("extension", ext),
			zap.String("allowedFormats", "jpg, jpeg, png, gif, webp"),
			zap.String("maxSizeMB", "10"))
		c.JSON(http.StatusBadRequest, gin.H{"error": errMsg})
		return
	}

	src, err := file.Open()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Ошибка при открытии файла"})
		return
	}
	defer src.Close()

	buffer := make([]byte, 512)
	if _, err := src.Read(buffer); err != nil && err != io.EOF {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Ошибка при чтении файла"})
		return
	}

	mimeType := http.DetectContentType(buffer)
	
	validImage := h.isValidImageFile(buffer, mimeType, ext)
	if !validImage {
		errMsg := "Недопустимый тип файла. Предпочтительные форматы: JPEG, PNG, GIF, WebP. Максимальный размер: 10 МБ"
		h.logger.Warn("Загрузка аватара: недопустимый MIME или содержимое",
			zap.String("mimeType", mimeType),
			zap.String("extension", ext),
			zap.String("filename", file.Filename),
			zap.String("allowedFormats", "JPEG, PNG, GIF, WebP"),
			zap.String("maxSizeMB", "10"))
		c.JSON(http.StatusBadRequest, gin.H{"error": errMsg})
		return
	}

	if _, err := src.Seek(0, io.SeekStart); err != nil {
		h.logger.Error("Ошибка сброса указателя файла", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Ошибка при чтении файла"})
		return
	}

	uploadDir := "uploads"
	if err := os.MkdirAll(uploadDir, 0755); err != nil {
		h.logger.Error("Ошибка создания директории для загрузки", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Ошибка при создании директории"})
		return
	}

	filename := fmt.Sprintf("%s_%d%s", uuid.New().String(), time.Now().Unix(), ext)
	filePath := filepath.Join(uploadDir, filename)

	dst, err := os.Create(filePath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Ошибка при создании файла"})
		return
	}
	defer dst.Close()

	if _, err := io.Copy(dst, src); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Ошибка при сохранении файла"})
		return
	}

	imageURL := fmt.Sprintf("/uploads/%s", filename)
	c.JSON(http.StatusOK, gin.H{"imageURL": imageURL})
}

func (h *UploadHandler) isValidImageFile(buffer []byte, mimeType string, ext string) bool {
	extLower := strings.ToLower(ext)
	// SVG исключён: может содержать скрипты (XSS)
	allowedMimeTypes := []string{
		"image/jpeg",
		"image/png",
		"image/gif",
		"image/webp",
	}

	mimeAllowed := false
	for _, mime := range allowedMimeTypes {
		if strings.HasPrefix(mimeType, mime) {
			mimeAllowed = true
			break
		}
	}

	if !mimeAllowed {
		return false
	}

	allowedExts := []string{".jpg", ".jpeg", ".png", ".gif", ".webp"}
	extAllowed := false
	for _, e := range allowedExts {
		if extLower == e {
			extAllowed = true
			break
		}
	}

	if !extAllowed {
		return false
	}

	if len(buffer) < 4 {
		return false
	}

	jpegMagic := []byte{0xFF, 0xD8, 0xFF}
	pngMagic := []byte{0x89, 0x50, 0x4E, 0x47}
	gifMagic := []byte{0x47, 0x49, 0x46, 0x38}
	webpMagic := []byte{0x52, 0x49, 0x46, 0x46}

	if bytes.HasPrefix(buffer, jpegMagic) {
		return extLower == ".jpg" || extLower == ".jpeg"
	}
	if bytes.HasPrefix(buffer, pngMagic) {
		return extLower == ".png"
	}
	if bytes.HasPrefix(buffer, gifMagic) {
		return extLower == ".gif"
	}
	if bytes.HasPrefix(buffer, webpMagic) && len(buffer) >= 12 {
		if bytes.Equal(buffer[8:12], []byte{0x57, 0x45, 0x42, 0x50}) {
			return extLower == ".webp"
		}
	}

	return false
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}

