package controllers

import (
	"context"
	"net/http"
	"os"
	"time"

	"einvitation-backend/config"
	"einvitation-backend/models"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"golang.org/x/crypto/bcrypt"
)

type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

func generateJWT(userId string) (string, error) {
	jwtSecret := []byte(os.Getenv("JWT_SECRET"))
	if len(jwtSecret) == 0 {
		jwtSecret = []byte("super-secret-default-key-einvitation")
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"userId": userId,
		"exp":    time.Now().Add(time.Hour * 72).Unix(),
	})

	return token.SignedString(jwtSecret)
}

func Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	userCollection := config.GetCollection("users")
	var user models.User

	err := userCollection.FindOne(context.TODO(), bson.M{"username": req.Username}).Decode(&user)
	if err != nil {
		// Admin user doesn't exist? Since it's a single-user system, we create it dynamically if there's strictly NO users yet (helps with bootstrapping)
		// OR we just return default error if we don't want to auto-create.
		// Let's implement an auto-bootstrap for the very first user just to make it easy to start
		count, _ := userCollection.CountDocuments(context.TODO(), bson.M{})
		if count == 0 {
			// Create the first admin user
			hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
			newUser := models.User{
				Username:  req.Username,
				Password:  string(hashedPassword),
				CreatedAt: time.Now(),
			}
			res, err := userCollection.InsertOne(context.TODO(), newUser)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create initial admin user"})
				return
			}
			token, _ := generateJWT(res.InsertedID.(primitive.ObjectID).Hex())
			c.JSON(http.StatusOK, gin.H{
				"token": token,
				"user": gin.H{
					"username": req.Username,
				},
			})
			return
		}

		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid username or password"})
		return
	}

	// Verify Password
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid username or password"})
		return
	}

	// Generate JWT
	token, err := generateJWT(user.ID.Hex())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not generate token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token": token,
		"user": gin.H{
			"id":       user.ID.Hex(),
			"username": user.Username,
		},
	})
}
