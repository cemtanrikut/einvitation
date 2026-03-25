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

func CreateInvitation(c *gin.Context) {
	userIdStr, _ := c.Get("userId")
	userId, err := primitive.ObjectIDFromHex(userIdStr.(string))
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid user context"})
		return
	}

	var req models.Invitation
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	req.UserID = userId
	req.CreatedAt = time.Now()
	req.UpdatedAt = time.Now()

	collection := config.GetCollection("invitations")
	res, err := collection.InsertOne(context.TODO(), req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create invitation"})
		return
	}

	req.ID = res.InsertedID.(primitive.ObjectID)
	c.JSON(http.StatusCreated, req)
}

func GetInvitations(c *gin.Context) {
	userIdStr, _ := c.Get("userId")
	userId, err := primitive.ObjectIDFromHex(userIdStr.(string))
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid user context"})
		return
	}

	collection := config.GetCollection("invitations")
	cursor, err := collection.Find(context.TODO(), bson.M{"userId": userId})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch invitations"})
		return
	}
	defer cursor.Close(context.TODO())

	var invitations []models.Invitation
	if err := cursor.All(context.TODO(), &invitations); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse invitations"})
		return
	}

	if invitations == nil {
		invitations = []models.Invitation{}
	}

	c.JSON(http.StatusOK, invitations)
}

func GetInvitationBySlug(c *gin.Context) {
	slug := c.Param("slug")

	var invitation models.Invitation
	collection := config.GetCollection("invitations")
	err := collection.FindOne(context.TODO(), bson.M{"slug": slug}).Decode(&invitation)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Invitation not found"})
		return
	}

	c.JSON(http.StatusOK, invitation)
}

func DeleteInvitation(c *gin.Context) {
	idStr := c.Param("id")
	id, err := primitive.ObjectIDFromHex(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid invitation ID"})
		return
	}

	userIdStr, _ := c.Get("userId")
	userId, _ := primitive.ObjectIDFromHex(userIdStr.(string))

	collection := config.GetCollection("invitations")
	res, err := collection.DeleteOne(context.TODO(), bson.M{"_id": id, "userId": userId})
	if err != nil || res.DeletedCount == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Invitation not found or unauthorized"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Invitation deleted successfully"})
}

func UpdateInvitation(c *gin.Context) {
	idStr := c.Param("id")
	id, err := primitive.ObjectIDFromHex(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid invitation ID"})
		return
	}

	userIdStr, _ := c.Get("userId")
	userId, _ := primitive.ObjectIDFromHex(userIdStr.(string))

	var req models.Invitation
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	req.UpdatedAt = time.Now()

	// We do not want to update _id, userId, or createdAt
	update := bson.M{
		"$set": bson.M{
			"slug":          req.Slug,
			"brideName":     req.BrideName,
			"groomName":     req.GroomName,
			"date":          req.Date,
			"time":          req.Time,
			"venueName":     req.VenueName,
			"venueAddress":  req.VenueAddress,
			"ceremonyVenue": req.CeremonyVenue,
			"ceremonyTime":  req.CeremonyTime,
			"templateId":    req.TemplateID,
			"message":       req.Message,
			"hasRsvp":       req.HasRSVP,
			"coverImage":    req.CoverImage,
			"updated_at":    req.UpdatedAt,
		},
	}

	collection := config.GetCollection("invitations")
	_, err = collection.UpdateOne(context.TODO(), bson.M{"_id": id, "userId": userId}, update)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update invitation"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Invitation updated successfully"})
}
