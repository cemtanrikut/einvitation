package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type RSVP struct {
	ID           primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	InvitationID primitive.ObjectID `bson:"invitationId" json:"invitationId"`
	Name         string             `bson:"name" json:"name"`
	Status       string             `bson:"status" json:"status"`         // "Katılacağım" | "Katılamayacağım"
	GuestCount   string             `bson:"guestCount" json:"guestCount"` // "1", "2", "3", "4", "5+"
	Message      string             `bson:"message" json:"message"`       // Guestbook message
	CreatedAt    time.Time          `bson:"created_at" json:"createdAt"`
}
