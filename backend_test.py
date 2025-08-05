#!/usr/bin/env python3
"""
Comprehensive Backend Testing for 2010 Tumblr Clone
Tests all API endpoints and functionality as specified in the review request.
"""

import requests
import json
import time
from datetime import datetime
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv('/app/frontend/.env')

# Get backend URL from environment
BACKEND_URL = os.getenv('REACT_APP_BACKEND_URL', 'http://localhost:8001')
API_BASE = f"{BACKEND_URL}/api"

class TumblrBackendTester:
    def __init__(self):
        self.session = requests.Session()
        self.auth_token = None
        self.test_users = []
        self.test_posts = []
        self.results = {
            'passed': 0,
            'failed': 0,
            'errors': []
        }
    
    def log_result(self, test_name, success, message=""):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        if message:
            print(f"   {message}")
        
        if success:
            self.results['passed'] += 1
        else:
            self.results['failed'] += 1
            self.results['errors'].append(f"{test_name}: {message}")
    
    def test_api_health(self):
        """Test if API is accessible"""
        try:
            response = self.session.get(f"{API_BASE}/")
            if response.status_code == 200:
                data = response.json()
                self.log_result("API Health Check", True, f"API responding: {data.get('message', 'OK')}")
                return True
            else:
                self.log_result("API Health Check", False, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("API Health Check", False, f"Connection error: {str(e)}")
            return False
    
    def test_user_registration(self):
        """Test user registration endpoint"""
        test_users_data = [
            {
                "username": "vintage_blogger",
                "email": "vintage@tumblr2010.com",
                "password": "aesthetic123",
                "display_name": "Vintage Aesthetic",
                "bio": "Lover of all things vintage and aesthetic ✨",
                "avatar": "https://images.unsplash.com/photo-1494790108755-2616c9c9b8d4?w=150"
            },
            {
                "username": "indie_artist",
                "email": "indie@tumblr2010.com", 
                "password": "creative456",
                "display_name": "Indie Creator",
                "bio": "Creating art in the digital age 🎨",
                "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
            }
        ]
        
        for user_data in test_users_data:
            try:
                response = self.session.post(f"{API_BASE}/register", json=user_data)
                
                if response.status_code == 200:
                    data = response.json()
                    if 'access_token' in data and 'token_type' in data:
                        self.test_users.append({
                            'user_data': user_data,
                            'token': data['access_token']
                        })
                        self.log_result(f"User Registration - {user_data['username']}", True, 
                                      f"Token received: {data['token_type']}")
                    else:
                        self.log_result(f"User Registration - {user_data['username']}", False, 
                                      "Missing token in response")
                else:
                    self.log_result(f"User Registration - {user_data['username']}", False, 
                                  f"Status: {response.status_code}, Response: {response.text}")
            except Exception as e:
                self.log_result(f"User Registration - {user_data['username']}", False, str(e))
    
    def test_duplicate_registration(self):
        """Test that duplicate registration is prevented"""
        if not self.test_users:
            self.log_result("Duplicate Registration Test", False, "No users to test with")
            return
        
        duplicate_data = self.test_users[0]['user_data'].copy()
        try:
            response = self.session.post(f"{API_BASE}/register", json=duplicate_data)
            
            if response.status_code == 400:
                self.log_result("Duplicate Registration Prevention", True, 
                              "Correctly rejected duplicate registration")
            else:
                self.log_result("Duplicate Registration Prevention", False, 
                              f"Should have returned 400, got {response.status_code}")
        except Exception as e:
            self.log_result("Duplicate Registration Prevention", False, str(e))
    
    def test_user_login(self):
        """Test user login endpoint"""
        if not self.test_users:
            self.log_result("User Login Test", False, "No registered users to test with")
            return
        
        for user_info in self.test_users:
            user_data = user_info['user_data']
            login_data = {
                "username": user_data['username'],
                "password": user_data['password']
            }
            
            try:
                response = self.session.post(f"{API_BASE}/login", json=login_data)
                
                if response.status_code == 200:
                    data = response.json()
                    if 'access_token' in data:
                        # Update token with login token
                        user_info['login_token'] = data['access_token']
                        self.log_result(f"User Login - {user_data['username']}", True, 
                                      "Login successful, token received")
                    else:
                        self.log_result(f"User Login - {user_data['username']}", False, 
                                      "Missing token in response")
                else:
                    self.log_result(f"User Login - {user_data['username']}", False, 
                                  f"Status: {response.status_code}")
            except Exception as e:
                self.log_result(f"User Login - {user_data['username']}", False, str(e))
    
    def test_invalid_login(self):
        """Test login with invalid credentials"""
        invalid_login = {
            "username": "nonexistent_user",
            "password": "wrong_password"
        }
        
        try:
            response = self.session.post(f"{API_BASE}/login", json=invalid_login)
            
            if response.status_code == 401:
                self.log_result("Invalid Login Test", True, "Correctly rejected invalid credentials")
            else:
                self.log_result("Invalid Login Test", False, 
                              f"Should have returned 401, got {response.status_code}")
        except Exception as e:
            self.log_result("Invalid Login Test", False, str(e))
    
    def test_protected_route_me(self):
        """Test /me endpoint with JWT authentication"""
        if not self.test_users:
            self.log_result("Protected Route /me Test", False, "No authenticated users")
            return
        
        for user_info in self.test_users:
            token = user_info.get('login_token', user_info.get('token'))
            if not token:
                continue
                
            headers = {"Authorization": f"Bearer {token}"}
            
            try:
                response = self.session.get(f"{API_BASE}/me", headers=headers)
                
                if response.status_code == 200:
                    data = response.json()
                    expected_fields = ['id', 'username', 'display_name', 'bio', 'avatar', 
                                     'followers_count', 'following_count', 'posts_count']
                    
                    if all(field in data for field in expected_fields):
                        user_info['user_id'] = data['id']  # Store for later tests
                        self.log_result(f"Protected Route /me - {user_info['user_data']['username']}", 
                                      True, f"All fields present: {data['username']}")
                    else:
                        missing = [f for f in expected_fields if f not in data]
                        self.log_result(f"Protected Route /me - {user_info['user_data']['username']}", 
                                      False, f"Missing fields: {missing}")
                else:
                    self.log_result(f"Protected Route /me - {user_info['user_data']['username']}", 
                                  False, f"Status: {response.status_code}")
            except Exception as e:
                self.log_result(f"Protected Route /me - {user_info['user_data']['username']}", 
                              False, str(e))
    
    def test_unauthorized_access(self):
        """Test that protected routes require authentication"""
        try:
            response = self.session.get(f"{API_BASE}/me")
            
            if response.status_code == 401:
                self.log_result("Unauthorized Access Test", True, "Correctly rejected unauthenticated request")
            else:
                self.log_result("Unauthorized Access Test", False, 
                              f"Should have returned 401, got {response.status_code}")
        except Exception as e:
            self.log_result("Unauthorized Access Test", False, str(e))
    
    def test_create_posts(self):
        """Test creating different types of posts"""
        if not self.test_users:
            self.log_result("Create Posts Test", False, "No authenticated users")
            return
        
        # Use first user for creating posts
        user_info = self.test_users[0]
        token = user_info.get('login_token', user_info.get('token'))
        headers = {"Authorization": f"Bearer {token}"}
        
        test_posts = [
            {
                "type": "text",
                "title": "My Vintage Aesthetic Journey",
                "content": "Exploring the beauty of vintage aesthetics in 2010. There's something magical about the simplicity and authenticity of this era. ✨",
                "tags": ["vintage", "aesthetic", "2010", "nostalgia"]
            },
            {
                "type": "photo",
                "image": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500",
                "description": "Sunset vibes from my vintage camera collection 📸",
                "tags": ["photography", "vintage", "sunset"]
            },
            {
                "type": "quote",
                "quote": "The best things in life are the people we love, the places we've been, and the memories we've made along the way.",
                "source": "Unknown",
                "tags": ["quotes", "inspiration", "life"]
            },
            {
                "type": "link",
                "link": "https://example.com/vintage-aesthetic-guide",
                "title": "Ultimate Vintage Aesthetic Guide",
                "description": "Everything you need to know about achieving that perfect vintage look",
                "tags": ["guide", "vintage", "aesthetic"]
            }
        ]
        
        for post_data in test_posts:
            try:
                response = self.session.post(f"{API_BASE}/posts", json=post_data, headers=headers)
                
                if response.status_code == 200:
                    data = response.json()
                    required_fields = ['id', 'user_id', 'username', 'type', 'likes_count', 
                                     'reblogs_count', 'is_liked', 'is_reblogged', 'created_at', 'timestamp']
                    
                    if all(field in data for field in required_fields):
                        self.test_posts.append(data)
                        self.log_result(f"Create Post - {post_data['type']}", True, 
                                      f"Post created with ID: {data['id']}")
                    else:
                        missing = [f for f in required_fields if f not in data]
                        self.log_result(f"Create Post - {post_data['type']}", False, 
                                      f"Missing fields: {missing}")
                else:
                    self.log_result(f"Create Post - {post_data['type']}", False, 
                                  f"Status: {response.status_code}, Response: {response.text}")
            except Exception as e:
                self.log_result(f"Create Post - {post_data['type']}", False, str(e))
    
    def test_fetch_posts(self):
        """Test fetching posts endpoint"""
        if not self.test_users:
            self.log_result("Fetch Posts Test", False, "No authenticated users")
            return
        
        user_info = self.test_users[0]
        token = user_info.get('login_token', user_info.get('token'))
        headers = {"Authorization": f"Bearer {token}"}
        
        try:
            response = self.session.get(f"{API_BASE}/posts", headers=headers)
            
            if response.status_code == 200:
                posts = response.json()
                
                if isinstance(posts, list):
                    if len(posts) > 0:
                        # Check if posts have required fields
                        sample_post = posts[0]
                        required_fields = ['id', 'user_id', 'username', 'type', 'likes_count', 
                                         'reblogs_count', 'is_liked', 'is_reblogged', 'timestamp']
                        
                        if all(field in sample_post for field in required_fields):
                            self.log_result("Fetch Posts", True, 
                                          f"Retrieved {len(posts)} posts with correct structure")
                        else:
                            missing = [f for f in required_fields if f not in sample_post]
                            self.log_result("Fetch Posts", False, f"Posts missing fields: {missing}")
                    else:
                        self.log_result("Fetch Posts", True, "No posts found (expected for new user)")
                else:
                    self.log_result("Fetch Posts", False, "Response is not a list")
            else:
                self.log_result("Fetch Posts", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("Fetch Posts", False, str(e))
    
    def test_like_posts(self):
        """Test liking posts functionality"""
        if not self.test_posts or len(self.test_users) < 2:
            self.log_result("Like Posts Test", False, "Need posts and multiple users")
            return
        
        # Use second user to like first user's posts
        user_info = self.test_users[1]
        token = user_info.get('login_token', user_info.get('token'))
        headers = {"Authorization": f"Bearer {token}"}
        
        post_id = self.test_posts[0]['id']
        
        try:
            # Like the post
            response = self.session.post(f"{API_BASE}/posts/{post_id}/like", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                if 'liked' in data and data['liked'] == True:
                    self.log_result("Like Post", True, f"Post liked successfully: {data['message']}")
                    
                    # Test unliking
                    response2 = self.session.post(f"{API_BASE}/posts/{post_id}/like", headers=headers)
                    if response2.status_code == 200:
                        data2 = response2.json()
                        if 'liked' in data2 and data2['liked'] == False:
                            self.log_result("Unlike Post", True, f"Post unliked successfully: {data2['message']}")
                        else:
                            self.log_result("Unlike Post", False, "Unlike response incorrect")
                    else:
                        self.log_result("Unlike Post", False, f"Unlike failed: {response2.status_code}")
                else:
                    self.log_result("Like Post", False, "Like response incorrect")
            else:
                self.log_result("Like Post", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("Like Post", False, str(e))
    
    def test_reblog_posts(self):
        """Test reblogging posts functionality"""
        if not self.test_posts or len(self.test_users) < 2:
            self.log_result("Reblog Posts Test", False, "Need posts and multiple users")
            return
        
        # Use second user to reblog first user's posts
        user_info = self.test_users[1]
        token = user_info.get('login_token', user_info.get('token'))
        headers = {"Authorization": f"Bearer {token}"}
        
        post_id = self.test_posts[0]['id']
        
        try:
            # Reblog the post
            response = self.session.post(f"{API_BASE}/posts/{post_id}/reblog", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                if 'reblogged' in data and data['reblogged'] == True:
                    self.log_result("Reblog Post", True, f"Post reblogged successfully: {data['message']}")
                    
                    # Test un-reblogging
                    response2 = self.session.post(f"{API_BASE}/posts/{post_id}/reblog", headers=headers)
                    if response2.status_code == 200:
                        data2 = response2.json()
                        if 'reblogged' in data2 and data2['reblogged'] == False:
                            self.log_result("Un-reblog Post", True, f"Post un-reblogged successfully: {data2['message']}")
                        else:
                            self.log_result("Un-reblog Post", False, "Un-reblog response incorrect")
                    else:
                        self.log_result("Un-reblog Post", False, f"Un-reblog failed: {response2.status_code}")
                else:
                    self.log_result("Reblog Post", False, "Reblog response incorrect")
            else:
                self.log_result("Reblog Post", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("Reblog Post", False, str(e))
    
    def test_follow_users(self):
        """Test following users functionality"""
        if len(self.test_users) < 2:
            self.log_result("Follow Users Test", False, "Need multiple users")
            return
        
        # First user follows second user
        user1 = self.test_users[0]
        user2 = self.test_users[1]
        
        token = user1.get('login_token', user1.get('token'))
        headers = {"Authorization": f"Bearer {token}"}
        
        username_to_follow = user2['user_data']['username']
        
        try:
            # Follow the user
            response = self.session.post(f"{API_BASE}/users/{username_to_follow}/follow", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                if 'following' in data and data['following'] == True:
                    self.log_result("Follow User", True, f"User followed successfully: {data['message']}")
                    
                    # Test unfollowing
                    response2 = self.session.post(f"{API_BASE}/users/{username_to_follow}/follow", headers=headers)
                    if response2.status_code == 200:
                        data2 = response2.json()
                        if 'following' in data2 and data2['following'] == False:
                            self.log_result("Unfollow User", True, f"User unfollowed successfully: {data2['message']}")
                        else:
                            self.log_result("Unfollow User", False, "Unfollow response incorrect")
                    else:
                        self.log_result("Unfollow User", False, f"Unfollow failed: {response2.status_code}")
                else:
                    self.log_result("Follow User", False, "Follow response incorrect")
            else:
                self.log_result("Follow User", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("Follow User", False, str(e))
    
    def test_follow_self_prevention(self):
        """Test that users cannot follow themselves"""
        if not self.test_users:
            self.log_result("Follow Self Prevention Test", False, "No users to test with")
            return
        
        user_info = self.test_users[0]
        token = user_info.get('login_token', user_info.get('token'))
        headers = {"Authorization": f"Bearer {token}"}
        
        username = user_info['user_data']['username']
        
        try:
            response = self.session.post(f"{API_BASE}/users/{username}/follow", headers=headers)
            
            if response.status_code == 400:
                self.log_result("Follow Self Prevention", True, "Correctly prevented self-following")
            else:
                self.log_result("Follow Self Prevention", False, 
                              f"Should have returned 400, got {response.status_code}")
        except Exception as e:
            self.log_result("Follow Self Prevention", False, str(e))
    
    def test_nonexistent_user_follow(self):
        """Test following a non-existent user"""
        if not self.test_users:
            self.log_result("Nonexistent User Follow Test", False, "No users to test with")
            return
        
        user_info = self.test_users[0]
        token = user_info.get('login_token', user_info.get('token'))
        headers = {"Authorization": f"Bearer {token}"}
        
        try:
            response = self.session.post(f"{API_BASE}/users/nonexistent_user_12345/follow", headers=headers)
            
            if response.status_code == 404:
                self.log_result("Nonexistent User Follow", True, "Correctly returned 404 for non-existent user")
            else:
                self.log_result("Nonexistent User Follow", False, 
                              f"Should have returned 404, got {response.status_code}")
        except Exception as e:
            self.log_result("Nonexistent User Follow", False, str(e))
    
    def test_data_persistence(self):
        """Test that data persists correctly by re-fetching user info"""
        if not self.test_users:
            self.log_result("Data Persistence Test", False, "No users to test with")
            return
        
        user_info = self.test_users[0]
        token = user_info.get('login_token', user_info.get('token'))
        headers = {"Authorization": f"Bearer {token}"}
        
        try:
            response = self.session.get(f"{API_BASE}/me", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                
                # Check if user data matches what we registered
                original_data = user_info['user_data']
                
                checks = [
                    (data['username'] == original_data['username'], "Username matches"),
                    (data['display_name'] == original_data['display_name'], "Display name matches"),
                    (data['bio'] == original_data['bio'], "Bio matches"),
                    (isinstance(data['posts_count'], int), "Posts count is integer"),
                    (isinstance(data['followers_count'], int), "Followers count is integer"),
                    (isinstance(data['following_count'], int), "Following count is integer")
                ]
                
                all_passed = all(check[0] for check in checks)
                failed_checks = [check[1] for check in checks if not check[0]]
                
                if all_passed:
                    self.log_result("Data Persistence", True, "All user data persisted correctly")
                else:
                    self.log_result("Data Persistence", False, f"Failed checks: {failed_checks}")
            else:
                self.log_result("Data Persistence", False, f"Status: {response.status_code}")
        except Exception as e:
            self.log_result("Data Persistence", False, str(e))
    
    def run_all_tests(self):
        """Run all backend tests"""
        print("=" * 60)
        print("🧪 STARTING COMPREHENSIVE BACKEND TESTS")
        print("=" * 60)
        print(f"Backend URL: {BACKEND_URL}")
        print(f"API Base: {API_BASE}")
        print()
        
        # Test sequence
        tests = [
            ("API Health", self.test_api_health),
            ("User Registration", self.test_user_registration),
            ("Duplicate Registration Prevention", self.test_duplicate_registration),
            ("User Login", self.test_user_login),
            ("Invalid Login", self.test_invalid_login),
            ("Protected Route /me", self.test_protected_route_me),
            ("Unauthorized Access", self.test_unauthorized_access),
            ("Create Posts", self.test_create_posts),
            ("Fetch Posts", self.test_fetch_posts),
            ("Like Posts", self.test_like_posts),
            ("Reblog Posts", self.test_reblog_posts),
            ("Follow Users", self.test_follow_users),
            ("Follow Self Prevention", self.test_follow_self_prevention),
            ("Nonexistent User Follow", self.test_nonexistent_user_follow),
            ("Data Persistence", self.test_data_persistence)
        ]
        
        for test_name, test_func in tests:
            print(f"\n--- {test_name} ---")
            test_func()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"✅ Passed: {self.results['passed']}")
        print(f"❌ Failed: {self.results['failed']}")
        print(f"📈 Success Rate: {(self.results['passed'] / (self.results['passed'] + self.results['failed']) * 100):.1f}%")
        
        if self.results['errors']:
            print("\n🚨 FAILED TESTS:")
            for error in self.results['errors']:
                print(f"   • {error}")
        
        print("\n" + "=" * 60)
        return self.results['failed'] == 0

if __name__ == "__main__":
    tester = TumblrBackendTester()
    success = tester.run_all_tests()
    
    if success:
        print("🎉 ALL TESTS PASSED!")
        exit(0)
    else:
        print("💥 SOME TESTS FAILED!")
        exit(1)