from django.test import TestCase
from django.contrib.auth import get_user_model, authenticate
from rest_framework.test import APIClient
from rest_framework import status

User = get_user_model()

class ChangePasswordTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            username="rajantala",
            email="antalaraj214@gmail.com",
            password="InitialPassword123!"
        )

    def test_unauthenticated_cannot_change_password(self):
        res = self.client.post("/api/v1/auth/change-password/", {
            "new_password": "NewSecretPassword2026!",
            "confirm_password": "NewSecretPassword2026!"
        }, format="json")
        self.assertIn(res.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_password_mismatch_fails(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post("/api/v1/auth/change-password/", {
            "new_password": "NewSecretPassword2026!",
            "confirm_password": "DifferentPassword2026!"
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("confirm_password", str(res.data))

    def test_short_password_fails(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post("/api/v1/auth/change-password/", {
            "new_password": "short",
            "confirm_password": "short"
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_incorrect_current_password_fails(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post("/api/v1/auth/change-password/", {
            "current_password": "WrongCurrentPassword!",
            "new_password": "NewSecretPassword2026!",
            "confirm_password": "NewSecretPassword2026!"
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Current password is incorrect", str(res.data))

    def test_admin_direct_reset_success(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post("/api/v1/auth/change-password/", {
            "new_password": "NewSecretPassword2026!",
            "confirm_password": "NewSecretPassword2026!"
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data.get("success"))

        # Verify authentication works with new password and fails with old password
        self.admin.refresh_from_db()
        self.assertTrue(self.admin.check_password("NewSecretPassword2026!"))
        self.assertFalse(self.admin.check_password("InitialPassword123!"))

    def test_admin_with_valid_current_password_success(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post("/api/v1/auth/change-password/", {
            "current_password": "InitialPassword123!",
            "new_password": "AnotherSecretPassword2026!",
            "confirm_password": "AnotherSecretPassword2026!"
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data.get("success"))

        self.admin.refresh_from_db()
        self.assertTrue(self.admin.check_password("AnotherSecretPassword2026!"))

class RoleBasedAccessTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.viewer = User.objects.create_user(
            username="viewer",
            email="viewer@example.com",
            password="ViewerPassword123!",
            is_staff=False,
            is_superuser=False,
        )
        self.staff = User.objects.create_user(
            username="editor",
            email="editor@example.com",
            password="EditorPassword123!",
            is_staff=True,
            is_superuser=False,
        )
        self.superadmin = User.objects.create_superuser(
            username="superadmin",
            email="superadmin@example.com",
            password="SuperPassword123!",
        )

    def test_non_admin_cannot_login_or_access_me(self):
        res = self.client.post("/api/v1/auth/login/", {
            "username": "viewer",
            "password": "ViewerPassword123!",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

        self.client.force_authenticate(user=self.viewer)
        me_res = self.client.get("/api/v1/auth/me/")
        self.assertEqual(me_res.status_code, status.HTTP_403_FORBIDDEN)

        pw_res = self.client.post("/api/v1/auth/change-password/", {
            "current_password": "ViewerPassword123!",
            "new_password": "NewViewerPassword2026!",
            "confirm_password": "NewViewerPassword2026!",
        }, format="json")
        self.assertEqual(pw_res.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_can_login_with_email_and_role_returned(self):
        res = self.client.post("/api/v1/auth/login/", {
            "username": "editor@example.com",
            "password": "EditorPassword123!",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["data"]["user"]["role"], "admin")

    def test_staff_requires_current_password_to_change_password(self):
        self.client.force_authenticate(user=self.staff)
        res = self.client.post("/api/v1/auth/change-password/", {
            "new_password": "UpdatedEditorPassword2026!",
            "confirm_password": "UpdatedEditorPassword2026!",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Current password is required", str(res.data))
