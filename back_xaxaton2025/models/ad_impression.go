package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// AdImpression — запись показа для дедупликации (один показ на banner_id + fingerprint за 24ч)
type AdImpression struct {
	ID          uuid.UUID      `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	BannerID    uuid.UUID      `gorm:"type:uuid;not null;index:idx_ad_impression_lookup" json:"bannerId"`
	Fingerprint string         `gorm:"type:varchar(64);not null;index:idx_ad_impression_lookup" json:"fingerprint"`
	CreatedAt   time.Time      `json:"createdAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}

func (a *AdImpression) BeforeCreate(tx *gorm.DB) error {
	if a.ID == uuid.Nil {
		a.ID = uuid.New()
	}
	return nil
}
