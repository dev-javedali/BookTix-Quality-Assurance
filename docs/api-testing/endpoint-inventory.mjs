// Endpoint inventory derived from application commit ae564d473cada21307c3b7777922ad12933b4bc0.
// Access is based on SecurityConfig; service-level constraints are tested separately.
export const routes = [
  {
    "method": "GET",
    "path": "/account/activity",
    "sample": "/account/activity",
    "access": "customer",
    "source": "AftercareController.java"
  },
  {
    "method": "GET",
    "path": "/account/bookings",
    "sample": "/account/bookings",
    "access": "customer",
    "source": "TicketController.java"
  },
  {
    "method": "POST",
    "path": "/account/bookings/{id}/cancel",
    "sample": "/account/bookings/900001/cancel",
    "access": "customer",
    "source": "AftercareController.java"
  },
  {
    "method": "GET",
    "path": "/account/bookings/{id}/destinations",
    "sample": "/account/bookings/900001/destinations",
    "access": "customer",
    "source": "AftercareController.java"
  },
  {
    "method": "POST",
    "path": "/account/bookings/{id}/reviews",
    "sample": "/account/bookings/900001/reviews",
    "access": "customer",
    "source": "AftercareController.java"
  },
  {
    "method": "POST",
    "path": "/account/bookings/{id}/transfers",
    "sample": "/account/bookings/900001/transfers",
    "access": "customer",
    "source": "AftercareController.java"
  },
  {
    "method": "GET",
    "path": "/account/bookings/seats/{seat}/pdf",
    "sample": "/account/bookings/seats/900001/pdf",
    "access": "customer",
    "source": "TicketController.java"
  },
  {
    "method": "GET",
    "path": "/account/bookings/seats/{seat}/qr",
    "sample": "/account/bookings/seats/900001/qr",
    "access": "customer",
    "source": "TicketController.java"
  },
  {
    "method": "POST",
    "path": "/account/notices/{id}/read",
    "sample": "/account/notices/900001/read",
    "access": "customer",
    "source": "AftercareController.java"
  },
  {
    "method": "POST",
    "path": "/account/password",
    "sample": "/account/password",
    "access": "customer",
    "source": "AccountController.java"
  },
  {
    "method": "GET",
    "path": "/account/profile",
    "sample": "/account/profile",
    "access": "customer",
    "source": "AccountController.java"
  },
  {
    "method": "PUT",
    "path": "/account/profile",
    "sample": "/account/profile",
    "access": "customer",
    "source": "AccountController.java"
  },
  {
    "method": "POST",
    "path": "/account/reviews/{id}/reports",
    "sample": "/account/reviews/900001/reports",
    "access": "customer",
    "source": "AftercareController.java"
  },
  {
    "method": "GET",
    "path": "/account/sessions",
    "sample": "/account/sessions",
    "access": "customer",
    "source": "AccountController.java"
  },
  {
    "method": "POST",
    "path": "/account/sessions/revoke-others",
    "sample": "/account/sessions/revoke-others",
    "access": "customer",
    "source": "AccountController.java"
  },
  {
    "method": "POST",
    "path": "/account/support",
    "sample": "/account/support",
    "access": "customer",
    "source": "AftercareController.java"
  },
  {
    "method": "POST",
    "path": "/account/support/{id}/replies",
    "sample": "/account/support/900001/replies",
    "access": "customer",
    "source": "AftercareController.java"
  },
  {
    "method": "POST",
    "path": "/account/transfers/{id}/complete",
    "sample": "/account/transfers/900001/complete",
    "access": "customer",
    "source": "AftercareController.java"
  },
  {
    "method": "POST",
    "path": "/admin/admission/{show}",
    "sample": "/admin/admission/900001",
    "access": "admin",
    "source": "TicketController.java"
  },
  {
    "method": "GET",
    "path": "/admin/admission/branches/{branch}",
    "sample": "/admin/admission/branches/900001",
    "access": "admin",
    "source": "TicketController.java"
  },
  {
    "method": "GET",
    "path": "/admin/branches",
    "sample": "/admin/branches",
    "access": "admin",
    "source": "AdminController.java"
  },
  {
    "method": "GET",
    "path": "/admin/branches/{branch}/activity",
    "sample": "/admin/branches/900001/activity",
    "access": "admin",
    "source": "AftercareController.java"
  },
  {
    "method": "POST",
    "path": "/admin/branches/{branch}/shows/{id}/cancel",
    "sample": "/admin/branches/900001/shows/900001/cancel",
    "access": "admin",
    "source": "AftercareController.java"
  },
  {
    "method": "POST",
    "path": "/admin/branches/{branch}/support/{id}/replies",
    "sample": "/admin/branches/900001/support/900001/replies",
    "access": "admin",
    "source": "AftercareController.java"
  },
  {
    "method": "POST",
    "path": "/admin/branches/{branch}/transfers/{id}",
    "sample": "/admin/branches/900001/transfers/900001",
    "access": "admin",
    "source": "AftercareController.java"
  },
  {
    "method": "GET",
    "path": "/admin/branches/{branchId}",
    "sample": "/admin/branches/900001",
    "access": "admin",
    "source": "AdminController.java"
  },
  {
    "method": "GET",
    "path": "/admin/cinema",
    "sample": "/admin/cinema",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "GET",
    "path": "/admin/cinema/{branch}",
    "sample": "/admin/cinema/900001",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "PUT",
    "path": "/admin/cinema/{branch}",
    "sample": "/admin/cinema/900001",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "PUT",
    "path": "/admin/cinema/{branch}/movies/{movie}",
    "sample": "/admin/cinema/900001/movies/900001",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "POST",
    "path": "/admin/cinema/{branch}/policies",
    "sample": "/admin/cinema/900001/policies",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "PUT",
    "path": "/admin/cinema/{branch}/policies/{version}",
    "sample": "/admin/cinema/900001/policies/900001",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "POST",
    "path": "/admin/cinema/{branch}/screens",
    "sample": "/admin/cinema/900001/screens",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "PUT",
    "path": "/admin/cinema/{branch}/screens/{screen}",
    "sample": "/admin/cinema/900001/screens/900001",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "POST",
    "path": "/admin/cinema/{branch}/screens/{screen}/seats",
    "sample": "/admin/cinema/900001/screens/900001/seats",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "POST",
    "path": "/admin/cinema/{branch}/screens/{screen}/shows",
    "sample": "/admin/cinema/900001/screens/900001/shows",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "PUT",
    "path": "/admin/cinema/{branch}/screens/{screen}/shows/{show}",
    "sample": "/admin/cinema/900001/screens/900001/shows/900001",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "PUT",
    "path": "/admin/cinema/{branch}/seats/{seat}",
    "sample": "/admin/cinema/900001/seats/900001",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "PUT",
    "path": "/admin/cinema/{branch}/staff/{admin}",
    "sample": "/admin/cinema/900001/staff/900001",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "PUT",
    "path": "/admin/cinema/{branch}/staff/{admin}/move",
    "sample": "/admin/cinema/900001/staff/900001/move",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "POST",
    "path": "/admin/cinema/branches",
    "sample": "/admin/cinema/branches",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "POST",
    "path": "/admin/cinema/cities",
    "sample": "/admin/cinema/cities",
    "access": "admin",
    "source": "CinemaController.java"
  },
  {
    "method": "POST",
    "path": "/admin/cinema/invitations",
    "sample": "/admin/cinema/invitations",
    "access": "admin",
    "source": "BranchInvitations.java"
  },
  {
    "method": "POST",
    "path": "/admin/cinema/staff/{id}/deactivate",
    "sample": "/admin/cinema/staff/900001/deactivate",
    "access": "admin",
    "source": "BranchInvitations.java"
  },
  {
    "method": "GET",
    "path": "/admin/moderation",
    "sample": "/admin/moderation",
    "access": "admin",
    "source": "AftercareController.java"
  },
  {
    "method": "POST",
    "path": "/admin/moderation/{id}",
    "sample": "/admin/moderation/900001",
    "access": "admin",
    "source": "AftercareController.java"
  },
  {
    "method": "GET",
    "path": "/admin/movies",
    "sample": "/admin/movies",
    "access": "admin",
    "source": "AdminMovieController.java"
  },
  {
    "method": "POST",
    "path": "/admin/movies",
    "sample": "/admin/movies",
    "access": "admin",
    "source": "AdminMovieController.java"
  },
  {
    "method": "DELETE",
    "path": "/admin/movies/{movieId}",
    "sample": "/admin/movies/900001",
    "access": "admin",
    "source": "AdminMovieController.java"
  },
  {
    "method": "GET",
    "path": "/admin/movies/{movieId}",
    "sample": "/admin/movies/900001",
    "access": "admin",
    "source": "AdminMovieController.java"
  },
  {
    "method": "PUT",
    "path": "/admin/movies/{movieId}",
    "sample": "/admin/movies/900001",
    "access": "admin",
    "source": "AdminMovieController.java"
  },
  {
    "method": "DELETE",
    "path": "/admin/movies/{movieId}/poster",
    "sample": "/admin/movies/900001/poster",
    "access": "admin",
    "source": "AdminMovieController.java"
  },
  {
    "method": "GET",
    "path": "/admin/movies/{movieId}/poster",
    "sample": "/admin/movies/900001/poster",
    "access": "admin",
    "source": "AdminMovieController.java"
  },
  {
    "method": "POST",
    "path": "/admin/movies/{movieId}/poster",
    "sample": "/admin/movies/900001/poster",
    "access": "admin",
    "source": "AdminMovieController.java"
  },
  {
    "method": "PATCH",
    "path": "/admin/movies/{movieId}/status",
    "sample": "/admin/movies/900001/status",
    "access": "admin",
    "source": "AdminMovieController.java"
  },
  {
    "method": "GET",
    "path": "/admin/operations/audit",
    "sample": "/admin/operations/audit",
    "access": "admin",
    "source": "OperationsController.java"
  },
  {
    "method": "POST",
    "path": "/admin/operations/backups/pre-migration",
    "sample": "/admin/operations/backups/pre-migration",
    "access": "admin",
    "source": "BackupController.java"
  },
  {
    "method": "POST",
    "path": "/admin/operations/backups/restore-tests",
    "sample": "/admin/operations/backups/restore-tests",
    "access": "admin",
    "source": "BackupController.java"
  },
  {
    "method": "POST",
    "path": "/admin/operations/backups/run",
    "sample": "/admin/operations/backups/run",
    "access": "admin",
    "source": "BackupController.java"
  },
  {
    "method": "GET",
    "path": "/admin/operations/branches/{branchId}/reports",
    "sample": "/admin/operations/branches/900001/reports",
    "access": "admin",
    "source": "OperationsController.java"
  },
  {
    "method": "GET",
    "path": "/admin/operations/dashboard",
    "sample": "/admin/operations/dashboard",
    "access": "admin",
    "source": "OperationsController.java"
  },
  {
    "method": "POST",
    "path": "/admin/operations/maintenance",
    "sample": "/admin/operations/maintenance",
    "access": "admin",
    "source": "OperationsController.java"
  },
  {
    "method": "GET",
    "path": "/admin/operations/service-health",
    "sample": "/admin/operations/service-health",
    "access": "admin",
    "source": "OperationsController.java"
  },
  {
    "method": "POST",
    "path": "/admin/recovery-codes",
    "sample": "/admin/recovery-codes",
    "access": "admin",
    "source": "AdminController.java"
  },
  {
    "method": "POST",
    "path": "/auth/branch-invitations/accept",
    "sample": "/auth/branch-invitations/accept",
    "access": "public",
    "source": "BranchInvitations.java"
  },
  {
    "method": "GET",
    "path": "/auth/csrf",
    "sample": "/auth/csrf",
    "access": "public",
    "source": "IdentityController.java"
  },
  {
    "method": "POST",
    "path": "/auth/email/complete",
    "sample": "/auth/email/complete",
    "access": "public",
    "source": "EmailActions.java"
  },
  {
    "method": "POST",
    "path": "/auth/email/request",
    "sample": "/auth/email/request",
    "access": "public",
    "source": "EmailActions.java"
  },
  {
    "method": "POST",
    "path": "/auth/login",
    "sample": "/auth/login",
    "access": "public",
    "source": "IdentityController.java"
  },
  {
    "method": "POST",
    "path": "/auth/logout",
    "sample": "/auth/logout",
    "access": "authenticated",
    "source": "IdentityController.java"
  },
  {
    "method": "GET",
    "path": "/auth/me",
    "sample": "/auth/me",
    "access": "authenticated",
    "source": "IdentityController.java"
  },
  {
    "method": "POST",
    "path": "/auth/recovery/verify",
    "sample": "/auth/recovery/verify",
    "access": "public",
    "source": "IdentityController.java"
  },
  {
    "method": "POST",
    "path": "/auth/register",
    "sample": "/auth/register",
    "access": "public",
    "source": "IdentityController.java"
  },
  {
    "method": "POST",
    "path": "/auth/staff/login",
    "sample": "/auth/staff/login",
    "access": "public",
    "source": "IdentityController.java"
  },
  {
    "method": "POST",
    "path": "/auth/totp/verify",
    "sample": "/auth/totp/verify",
    "access": "public",
    "source": "IdentityController.java"
  },
  {
    "method": "DELETE",
    "path": "/holds/{id}",
    "sample": "/holds/900001",
    "access": "customer",
    "source": "SeatHoldController.java"
  },
  {
    "method": "PUT",
    "path": "/holds/{id}",
    "sample": "/holds/900001",
    "access": "customer",
    "source": "SeatHoldController.java"
  },
  {
    "method": "POST",
    "path": "/holds/{id}/checkout",
    "sample": "/holds/900001/checkout",
    "access": "customer",
    "source": "CheckoutController.java"
  },
  {
    "method": "GET",
    "path": "/movies",
    "sample": "/movies",
    "access": "public",
    "source": "MovieController.java"
  },
  {
    "method": "GET",
    "path": "/movies/{id}/reviews",
    "sample": "/movies/900001/reviews",
    "access": "public",
    "source": "AftercareController.java"
  },
  {
    "method": "GET",
    "path": "/movies/{movieId}",
    "sample": "/movies/900001",
    "access": "public",
    "source": "MovieController.java"
  },
  {
    "method": "GET",
    "path": "/movies/{movieId}/poster",
    "sample": "/movies/900001/poster",
    "access": "public",
    "source": "MovieController.java"
  },
  {
    "method": "GET",
    "path": "/movies/genres",
    "sample": "/movies/genres",
    "access": "public",
    "source": "MovieController.java"
  },
  {
    "method": "GET",
    "path": "/movies/languages",
    "sample": "/movies/languages",
    "access": "public",
    "source": "MovieController.java"
  },
  {
    "method": "GET",
    "path": "/movies/schedule",
    "sample": "/movies/schedule",
    "access": "public",
    "source": "ShowtimeController.java"
  },
  {
    "method": "GET",
    "path": "/service-status",
    "sample": "/service-status",
    "access": "public",
    "source": "ServiceStatusController.java"
  },
  {
    "method": "GET",
    "path": "/showtimes",
    "sample": "/showtimes?date=2030-01-01",
    "access": "public",
    "source": "ShowtimeController.java"
  },
  {
    "method": "POST",
    "path": "/showtimes/{id}/holds",
    "sample": "/showtimes/900001/holds",
    "access": "customer",
    "source": "SeatHoldController.java"
  },
  {
    "method": "GET",
    "path": "/showtimes/{id}/seats",
    "sample": "/showtimes/900001/seats",
    "access": "public",
    "source": "SeatHoldController.java"
  }
];
