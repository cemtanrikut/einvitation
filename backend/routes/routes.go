package routes

import (
	"einvitation-backend/controllers"
	"einvitation-backend/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {
	api := r.Group("/api")

	// Public routes
	api.POST("/auth/login", controllers.Login)
	api.GET("/invitations/slug/:slug", controllers.GetInvitationBySlug)
	api.POST("/invitations/slug/:slug/rsvp", controllers.SubmitRSVP)

	// Protected Admin routes
	protected := api.Group("/")
	protected.Use(middleware.AuthMiddleware())
	{
		protected.GET("/invitations", controllers.GetInvitations)
		protected.POST("/invitations", controllers.CreateInvitation)
		protected.PUT("/invitations/:id", controllers.UpdateInvitation)
		protected.DELETE("/invitations/:id", controllers.DeleteInvitation)

		protected.GET("/invitations/:id/rsvps", controllers.GetRSVPsByInvitation)
	}
}
