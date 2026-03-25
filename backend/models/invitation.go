package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Invitation struct {
	ID            primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	UserID        primitive.ObjectID `bson:"userId" json:"userId"` // Admin user ID owning this
	Slug          string             `bson:"slug" json:"slug"`     // Unique URL identifier
	BrideName     string             `bson:"brideName" json:"brideName"`
	GroomName     string             `bson:"groomName" json:"groomName"`
	Date          string             `bson:"date" json:"date"`
	Time          string             `bson:"time" json:"time"`
	VenueName     string             `bson:"venueName" json:"venueName"`
	VenueAddress  string             `bson:"venueAddress" json:"venueAddress"`
	CeremonyVenue string             `bson:"ceremonyVenue" json:"ceremonyVenue"`
	CeremonyTime  string             `bson:"ceremonyTime" json:"ceremonyTime"`
	TemplateID    string             `bson:"templateId" json:"templateId"`
	Message       string             `bson:"message" json:"message"`
	HasRSVP       bool               `bson:"hasRsvp" json:"hasRsvp"`
	CoverImage    string             `bson:"coverImage" json:"coverImage"`
	CreatedAt     time.Time          `bson:"created_at" json:"createdAt"`
	UpdatedAt     time.Time          `bson:"updated_at" json:"updatedAt"`
}
