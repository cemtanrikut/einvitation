package controllers

import (
	"context"
	"net/http"
	"time"

	"einvitation-backend/config"
	"einvitation-backend/models"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

func SubmitRSVP(c *gin.Context) {
	slug := c.Param("slug")

	// First find the invitation to get its ID
	var invitation models.Invitation
	invCollection := config.GetCollection("invitations")
	err := invCollection.FindOne(context.TODO(), bson.M{"slug": slug}).Decode(&invitation)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Invitation not found"})
		return
	}

	if !invitation.HasRSVP {
		c.JSON(http.StatusBadRequest, gin.H{"error": "This invitation does not accept RSVPs"})
		return
	}

	var req models.RSVP
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	req.InvitationID = invitation.ID
	req.CreatedAt = time.Now()

	collection := config.GetCollection("rsvps")
	res, err := collection.InsertOne(context.TODO(), req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to submit RSVP"})
		return
	}

	req.ID = res.InsertedID.(primitive.ObjectID)
	c.JSON(http.StatusCreated, req)
}

func GetRSVPsByInvitation(c *gin.Context) {
	// Protected endpoint for the admin
	idStr := c.Param("id")
	invitationId, err := primitive.ObjectIDFromHex(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid invitation ID"})
		return
	}

	userIdStr, _ := c.Get("userId")
	userId, _ := primitive.ObjectIDFromHex(userIdStr.(string))

	// Verify the admin owns this invitation
	var invitation models.Invitation
	invCollection := config.GetCollection("invitations")
	err = invCollection.FindOne(context.TODO(), bson.M{"_id": invitationId, "userId": userId}).Decode(&invitation)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Invitation not found or unauthorized"})
		return
	}

	// Fetch RSVPs
	rsvpCollection := config.GetCollection("rsvps")
	cursor, err := rsvpCollection.Find(context.TODO(), bson.M{"invitationId": invitationId})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch RSVPs"})
		return
	}
	defer cursor.Close(context.TODO())

	var rsvps []models.RSVP
	if err := cursor.All(context.TODO(), &rsvps); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse RSVPs"})
		return
	}

	if rsvps == nil {
		rsvps = []models.RSVP{}
	}

	c.JSON(http.StatusOK, rsvps)
}
