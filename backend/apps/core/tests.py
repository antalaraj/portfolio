from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.profiles.models import Profile
from apps.pages.models import Page, PageSection, SectionType
from apps.projects.models import Project
from apps.skills.models import SkillCategory, Skill
from apps.contact.models import ContactMessage
from apps.core.models import PublishableStatus

User = get_user_model()

class PortfolioAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Admin user
        self.admin = User.objects.create_superuser(
            username='testadmin',
            email='admin@test.com',
            password='TestPassword123!'
        )

        # Profile
        self.profile = Profile.objects.create(
            full_name='Raj Antala',
            headline='AI Engineer | Data Science | Generative AI',
            email='contact@rajantala.com'
        )

        # Page and section
        self.page = Page.objects.create(
            title='Home',
            slug='home',
            status=PublishableStatus.PUBLISHED
        )
        self.section1 = PageSection.objects.create(
            page=self.page,
            section_type=SectionType.HERO,
            title='Hero',
            display_order=1,
            is_active=True
        )
        self.section2 = PageSection.objects.create(
            page=self.page,
            section_type=SectionType.PROJECTS,
            title='Projects',
            display_order=2,
            is_active=True
        )

        # Published project
        self.project_pub = Project.objects.create(
            title='Published AI Project',
            slug='published-ai-project',
            short_description='A published project description',
            full_description='Detailed description',
            status=PublishableStatus.PUBLISHED
        )

        # Draft project
        self.project_draft = Project.objects.create(
            title='Draft AI Project',
            slug='draft-ai-project',
            short_description='A draft project description',
            full_description='Detailed draft description',
            status=PublishableStatus.DRAFT
        )

    def test_public_profile_endpoint(self):
        url = reverse('public-profile')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertEqual(response.data['data']['full_name'], 'Raj Antala')

    def test_public_projects_only_returns_published(self):
        url = reverse('public-projects-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['data']), 1)
        self.assertEqual(response.data['data'][0]['slug'], 'published-ai-project')

    def test_public_page_endpoint(self):
        url = reverse('public-page-detail', kwargs={'slug': 'home'})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertEqual(len(response.data['data']['sections']), 2)

    def test_public_contact_submission(self):
        url = reverse('public-contact-submit')
        payload = {
            'name': 'Jane Doe',
            'email': 'jane@example.com',
            'subject': 'Project Consultation',
            'message': 'We would love to collaborate with you on an AI pipeline.'
        }
        response = self.client.post(url, payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data['success'])
        self.assertEqual(ContactMessage.objects.count(), 1)
        msg = ContactMessage.objects.first()
        self.assertEqual(msg.sender_name, 'Jane Doe')
        self.assertFalse(msg.is_read)

    def test_admin_endpoints_require_authentication(self):
        # Anonymous request to admin overview
        url = reverse('admin-analytics-overview')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_login_and_access(self):
        login_url = reverse('auth_login')
        login_res = self.client.post(login_url, {
            'username': 'testadmin',
            'password': 'TestPassword123!'
        })
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertTrue(login_res.data['success'])

        # Now access admin overview
        url = reverse('admin-analytics-overview')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertIn('metrics', response.data['data'])

    def test_admin_reorder_sections(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse('admin-reorder-sections')
        payload = {
            'order': [
                {'id': str(self.section1.id), 'display_order': 5},
                {'id': str(self.section2.id), 'display_order': 1}
            ]
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.section1.refresh_from_db()
        self.section2.refresh_from_db()
        self.assertEqual(self.section1.display_order, 5)
        self.assertEqual(self.section2.display_order, 1)

    def test_admin_skills_not_truncated_beyond_ten(self):
        cat = SkillCategory.objects.create(name='AI Frameworks', display_order=1)
        for i in range(15):
            Skill.objects.create(category=cat, name=f'Skill {i}', display_order=i, is_visible=True)
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/v1/admin/skills/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIsInstance(res.data, list)
        self.assertEqual(len(res.data), 15)

    def test_admin_media_upload_rejects_svg_and_allows_png(self):
        import tempfile
        from django.test import override_settings
        from django.core.files.uploadedfile import SimpleUploadedFile

        self.client.force_authenticate(user=self.admin)
        with tempfile.TemporaryDirectory() as tmp_media:
            with override_settings(MEDIA_ROOT=tmp_media, CLOUDINARY_CLOUD_NAME='', CLOUDINARY_API_KEY=''):
                svg_file = SimpleUploadedFile('xss.svg', b'<svg onload=alert(1)></svg>', content_type='image/svg+xml')
                bad_res = self.client.post('/api/v1/admin/media/upload/', {'file': svg_file})
                self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

                png_file = SimpleUploadedFile(
                    'avatar.png',
                    b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde',
                    content_type='image/png',
                )
                good_res = self.client.post('/api/v1/admin/media/upload/', {'file': png_file})
                self.assertEqual(good_res.status_code, status.HTTP_201_CREATED)
                self.assertTrue(good_res.data['data']['file_url'].startswith('/media/uploads/'))

    def test_cms_sanitization_and_safe_link_validation(self):
        self.client.force_authenticate(user=self.admin)

        # Script injection is stripped from PageSection config_data
        sec_res = self.client.patch(
            f'/api/v1/admin/sections/{self.section1.id}/',
            {
                'title': 'Hero <script>alert(1)</script>',
                'config_data': {
                    'headline_line_1': 'Building <img src=x onerror=alert(1)> Systems.',
                    'cta_primary_link': '/#projects',
                },
            },
            format='json',
        )
        self.assertEqual(sec_res.status_code, status.HTTP_200_OK)
        self.assertNotIn('<script', sec_res.data['data']['title'].lower())
        self.assertNotIn('onerror=', sec_res.data['data']['config_data']['headline_line_1'].lower())

        # Unsafe javascript: link is rejected in section config_data and navigation
        bad_sec = self.client.patch(
            f'/api/v1/admin/sections/{self.section1.id}/',
            {'config_data': {'cta_primary_link': 'javascript:alert(1)'}},
            format='json',
        )
        self.assertEqual(bad_sec.status_code, status.HTTP_400_BAD_REQUEST)

        bad_nav = self.client.post(
            '/api/v1/admin/navigation/',
            {'label': 'Bad', 'destination': 'javascript:alert(1)', 'menu_location': 'header'},
            format='json',
        )
        self.assertEqual(bad_nav.status_code, status.HTTP_400_BAD_REQUEST)

        # SiteSetting ui_content and FooterSetting ui_config persist & expose cleanly publicly
        set_res = self.client.patch(
            '/api/v1/admin/settings/',
            {'ui_content': {'nav_primary_cta_label': 'Hire Me <script>bad()</script>'}},
            format='json',
        )
        self.assertEqual(set_res.status_code, status.HTTP_200_OK)
        pub_set = self.client.get('/api/v1/public/settings/')
        self.assertEqual(pub_set.status_code, status.HTTP_200_OK)
        self.assertEqual(pub_set.data['data']['ui_content']['nav_primary_cta_label'], 'Hire Me ')

        # SkillCategory role_label and description persist and serialize publicly
        cat_res = self.client.post(
            '/api/v1/admin/skill-categories/',
            {
                'name': 'Robotics Systems',
                'role_label': 'Embedded AI',
                'description': 'Real-time control loops.',
                'display_order': 10,
            },
            format='json',
        )
        self.assertEqual(cat_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(cat_res.data['role_label'], 'Embedded AI')
        self.assertEqual(cat_res.data['description'], 'Real-time control loops.')
