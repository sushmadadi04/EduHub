import json
import os
import random
import smtplib
import urllib.parse
import urllib.request
import base64
from email.mime.text import MIMEText
from http.server import HTTPServer, BaseHTTPRequestHandler
PORT = 8000
DB_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "database.json")
# ==========================================
# OTP REAL DISPATCH CONFIGURATION (OPTIONAL)
# ==========================================
# 1. Gmail SMTP settings to send REAL emails to user addresses:
# Note: Google requires generating an "App Password" (NOT your account password) 
# in Gmail Settings -> Account Security -> 2-Step Verification -> App Passwords.
SMTP_EMAIL = ""         # e.g., "your_gmail_address@gmail.com"
SMTP_PASSWORD = ""      # e.g., "xxxx xxxx xxxx xxxx" (16 character app password)
# 2. Twilio SMS settings to send REAL mobile text messages:
# Sign up at Twilio (free trial) to get these credentials.
TWILIO_ACCOUNT_SID = "" # e.g., "AC..."
TWILIO_AUTH_TOKEN = ""  # e.g., "auth_token_value"
TWILIO_PHONE_NUMBER = "" # e.g., "+18765432109"
# ==========================================
def send_gmail_otp(to_email, otp_code):
    if not SMTP_EMAIL or not SMTP_PASSWORD:
        return False
    try:
        body = f"Hello,\n\nYour verification code for the Mentor-Learner Hub account is: {otp_code}\n\nIf you did not request this code, please ignore this email.\n\nWarm regards,\nKnowledgeHub Team"
        msg = MIMEText(body)
        msg['Subject'] = 'KnowledgeHub Verification OTP Code'
        msg['From'] = SMTP_EMAIL
        msg['To'] = to_email
        
        with smtplib.SMTP("smtp.gmail.com", 587) as server:
            server.starttls()
            server.login(SMTP_EMAIL, SMTP_PASSWORD)
            server.send_message(msg)
        print(f"[SUCCESS] Real OTP Email sent to {to_email} successfully!")
        return True
    except Exception as e:
        print(f"[ERROR] Failed to send Gmail OTP email to {to_email}: {e}")
        return False
def send_twilio_sms(to_number, otp_code):
    if not TWILIO_ACCOUNT_SID or not TWILIO_AUTH_TOKEN or not TWILIO_PHONE_NUMBER:
        return False
    try:
        body = f"Your KnowledgeHub Verification Code is: {otp_code}"
        url = f"https://api.twilio.com/2010-04-01/Accounts/{TWILIO_ACCOUNT_SID}/Messages.json"
        
        # Standardize number formatting if user enters it without leading + or country code
        formatted_number = to_number.strip()
        if not formatted_number.startswith('+'):
            # Default to prepending country code e.g. +91 if length is 10
            if len(formatted_number) == 10:
                formatted_number = "+91" + formatted_number
            else:
                formatted_number = "+" + formatted_number
        post_data = urllib.parse.urlencode({
            "To": formatted_number,
            "From": TWILIO_PHONE_NUMBER,
            "Body": body
        }).encode("utf-8")
        
        req = urllib.request.Request(url, data=post_data, method="POST")
        
        # Twilio Basic Authentication header
        auth_str = f"{TWILIO_ACCOUNT_SID}:{TWILIO_AUTH_TOKEN}"
        b64_auth = base64.b64encode(auth_str.encode("utf-8")).decode("utf-8")
        req.add_header("Authorization", f"Basic {b64_auth}")
        req.add_header("Content-Type", "application/x-www-form-urlencoded")
        
        with urllib.request.urlopen(req) as response:
            if response.status in [200, 201]:
                print(f"[SUCCESS] Real OTP SMS sent to Twilio target {formatted_number} successfully!")
                return True
        return False
    except Exception as e:
        print(f"[ERROR] Failed to send Twilio OTP SMS to {to_number}: {e}")
        return False
# Moderation blocklist
BANNED_WORDS = [
    "abuse", "abusive", "offensive", "hate", "idiot", "jerk", "fool", "bastard",
    "bitch", "shit", "fuck", "crap", "spam", "scam", "loser", "stupid", "dumb",
    "asshole", "kill", "die", "garbage", "trash"
]
def generate_default_exam(course_title):
    title_lower = course_title.lower()
    if "web" in title_lower or "html" in title_lower or "css" in title_lower or "design" in title_lower:
        return {
            "questions": [
                {
                    "id": "q-1",
                    "question": "Which HTML element is used for the largest heading?",
                    "options": ["<h6>", "<heading>", "<h1>", "<head>"],
                    "correctIndex": 2
                },
                {
                    "id": "q-2",
                    "question": "What does CSS stand for?",
                    "options": ["Creative Style Sheets", "Cascading Style Sheets", "Computer Style Sheets", "Colorful Style Sheets"],
                    "correctIndex": 1
                },
                {
                    "id": "q-3",
                    "question": "Which property is used in CSS to change the background color of an element?",
                    "options": ["color", "bgcolor", "background-color", "background-style"],
                    "correctIndex": 2
                }
            ]
        }
    elif "javascript" in title_lower or "js" in title_lower or "programming" in title_lower:
        return {
            "questions": [
                {
                    "id": "q-1",
                    "question": "Which of the following is correct about features of JavaScript?",
                    "options": ["It is a lightweight, interpreted programming language.", "It is designed for creating network-centric applications.", "It is complementary to and integrated with Java.", "All of the above."],
                    "correctIndex": 3
                },
                {
                    "id": "q-2",
                    "question": "How do you create a function in JavaScript?",
                    "options": ["function myFunction()", "function:myFunction()", "function = myFunction()", "new Function myFunction()"],
                    "correctIndex": 0
                },
                {
                    "id": "q-3",
                    "question": "Which operator is used to assign a value to a variable?",
                    "options": ["*", "-", "=", "x"],
                    "correctIndex": 2
                }
            ]
        }
    else:
        return {
            "questions": [
                {
                    "id": "q-1",
                    "question": "What is the primary goal of this educational program?",
                    "options": ["To learn and develop new skills", "To pass time", "To get a certificate without effort", "To browse content only"],
                    "correctIndex": 0
                },
                {
                    "id": "q-2",
                    "question": "Which of the following is a key practice for effective learning?",
                    "options": ["Passive reading without practice", "Consistent review and hands-on application", "Cramming all lectures in one day", "Ignoring course materials"],
                    "correctIndex": 1
                },
                {
                    "id": "q-3",
                    "question": "What score percentage is required to pass the final exam and claim a certificate?",
                    "options": ["25%", "35%", "50%", "75%"],
                    "correctIndex": 2
                }
            ]
        }
def load_db():
    if not os.path.exists(DB_FILE):
        initial_data = {
            "users": {},
            "courses": [],
            "comments": {},
            "progress": {}
        }
        save_db(initial_data)
        return initial_data
    
    with open(DB_FILE, "r", encoding="utf-8") as f:
        try:
            db = json.load(f)
        except json.JSONDecodeError:
            db = {"users": {}, "courses": [], "comments": {}, "progress": {}}
            
    # Migration logic: convert old structures dynamically
    migrated = False
    for course in db.get("courses", []):
        # 1. Migrate flat materials list into chapters list
        if "chapters" not in course:
            materials = course.pop("materials", [])
            course["chapters"] = [
                {
                    "id": f"chap-{random.randint(100, 999)}",
                    "title": "Introduction & Course Lectures",
                    "materials": materials
                }
            ]
            migrated = True
        
        # 2. Add an exam if not present
        if "exam" not in course or not course["exam"] or not course["exam"].get("questions"):
            course["exam"] = generate_default_exam(course["title"])
            migrated = True
            
    if migrated:
        save_db(db)
        
    return db
def save_db(data):
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4)
# Simple check for banned words
def contains_abusive_content(text):
    if not text:
        return False
    normalized = text.lower()
    for word in BANNED_WORDS:
        # Check boundary or substring
        if word in normalized:
            return True
    return False
# In-memory OTP storage (username/phone/email -> {otp, verified})
PENDING_OTPS = {}
class APIHandler(BaseHTTPRequestHandler):
    def send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_cors_headers()
        self.end_headers()
    def respond_json(self, status, data):
        self.send_response(status)
        self.send_cors_headers()
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode("utf-8"))
    def do_GET(self):
        db = load_db()
        path = self.path.split('?')[0]
        # Serve static assets
        if path in ["/", "/index.html"]:
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            file_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "index.html")
            with open(file_path, "rb") as f:
                self.wfile.write(f.read())
            return
        elif path == "/app.js":
            self.send_response(200)
            self.send_header("Content-Type", "application/javascript; charset=utf-8")
            self.end_headers()
            file_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "app.js")
            with open(file_path, "rb") as f:
                self.wfile.write(f.read())
            return
        elif path == "/styles.css":
            self.send_response(200)
            self.send_header("Content-Type", "text/css; charset=utf-8")
            self.end_headers()
            file_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "styles.css")
            with open(file_path, "rb") as f:
                self.wfile.write(f.read())
            return
        elif path == "/api/courses":
            self.respond_json(200, db.get("courses", []))
        elif path.startswith("/api/comments/"):
            material_id = path.split("/")[-1]
            comments = db.get("comments", {}).get(material_id, [])
            self.respond_json(200, comments)
        elif path.startswith("/api/progress/"):
            username = path.split("/")[-1]
            user_progress = db.get("progress", {}).get(username, {})
            self.respond_json(200, user_progress)
        else:
            self.respond_json(404, {"error": "Not Found"})
    def do_POST(self):
        db = load_db()
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length).decode('utf-8')
        
        try:
            data = json.loads(body) if body else {}
        except json.JSONDecodeError:
            self.respond_json(400, {"error": "Invalid JSON"})
            return
        path = self.path.split('?')[0]
        # 1. Send OTP for Email / Mobile during registration
        if path == "/api/signup-otp":
            contact = data.get("contact")
            contact_type = data.get("type") # "email" or "mobile"
            if not contact:
                self.respond_json(400, {"error": "Contact information required"})
                return
            # Generate random 4 digit code
            otp_code = str(random.randint(1000, 9999))
            PENDING_OTPS[contact] = {"otp": otp_code, "verified": False}
            # Log to server console (this is the main 'simulated send' output)
            print(f"\n[OTP DISPATCH SYSTEM] Generating code {otp_code} for {contact_type}: {contact}")
            # Trigger real dispatch if configured
            real_sent = False
            dispatch_status = "simulated"
            if contact_type == "email":
                real_sent = send_gmail_otp(contact, otp_code)
                if real_sent:
                    dispatch_status = "sent_real_email"
            elif contact_type == "mobile":
                real_sent = send_twilio_sms(contact, otp_code)
                if real_sent:
                    dispatch_status = "sent_real_sms"
            if not real_sent:
                print(f"[OTP SIMULATOR FALLBACK] Show this code on frontend: {otp_code}\n")
            # Return success with the code in the response for visual app simulation
            self.respond_json(200, {
                "message": f"OTP sent to {contact_type} successfully.",
                "otp": otp_code,  # Client-side can intercept and show this in a styled toast
                "status": dispatch_status
            })
        # 2. Verify OTP
        elif path == "/api/verify-otp":
            contact = data.get("contact")
            entered_otp = data.get("otp")
            if not contact or not entered_otp:
                self.respond_json(400, {"error": "Contact and OTP are required"})
                return
            stored = PENDING_OTPS.get(contact)
            if stored and stored["otp"] == str(entered_otp).strip():
                PENDING_OTPS[contact]["verified"] = True
                self.respond_json(200, {"message": "Verification successful!", "verified": True})
            else:
                self.respond_json(400, {"error": "Invalid OTP code. Please try again."})
        # 3. Create Account (Register)
        elif path == "/api/register":
            username = data.get("username")
            password = data.get("password")
            email = data.get("email")
            mobile = data.get("mobile")
            if not username or not password or not email or not mobile:
                self.respond_json(400, {"error": "Missing required fields"})
                return
            if username in db["users"]:
                self.respond_json(400, {"error": "Username is already taken"})
                return
            # Save user
            db["users"][username] = {
                "firstName": data.get("firstName"),
                "lastName": data.get("lastName"),
                "dob": data.get("dob"),
                "username": username,
                "password": password, # In a real app we'd hash, but for local mock simple is fine
                "mobile": mobile,
                "email": email,
                "occupation": data.get("occupation"),
                "college": data.get("college", ""),
                "year": data.get("year", ""),
                "branch": data.get("branch", ""),
                "skillsKnow": data.get("skillsKnow", ""),
                "skillsLearn": data.get("skillsLearn", "")
            }
            save_db(db)
            self.respond_json(201, {"message": "Account created successfully!"})
        # 4. Login
        elif path == "/api/login":
            username = data.get("username")
            password = data.get("password")
            user = db["users"].get(username)
            if user and user["password"] == password:
                # Omit password in user response
                user_res = user.copy()
                del user_res["password"]
                self.respond_json(200, {"message": "Login successful!", "user": user_res})
            else:
                self.respond_json(400, {"error": "Invalid username or password"})
        # 5. Educator uploads course materials
        elif path == "/api/courses":
            title = data.get("title")
            description = data.get("description")
            chapters_data = data.get("chapters")
            materials = data.get("materials", [])
            educator = data.get("educator")
            educator_username = data.get("educatorUsername")
            skills = data.get("skills", [])
            exam = data.get("exam")
            if not title or not educator or not educator_username:
                self.respond_json(400, {"error": "Missing course details"})
                return
            # Check moderation on course title / desc
            if contains_abusive_content(title) or contains_abusive_content(description):
                self.respond_json(400, {"error": "Content contains offensive language. Upload blocked."})
                return
            # Generate course ID
            course_id = f"course-{random.randint(100, 999)}"
            new_course = {
                "id": course_id,
                "title": title,
                "educator": educator,
                "educatorUsername": educator_username,
                "skills": skills,
                "description": description,
                "chapters": [],
                "exam": exam if exam else generate_default_exam(title)
            }
            if chapters_data:
                # Limit to 10 chapters
                if len(chapters_data) > 10:
                    self.respond_json(400, {"error": "A course can contain at most 10 chapters"})
                    return
                # Check moderation on all chapters & materials
                for chap in chapters_data:
                    if contains_abusive_content(chap.get("title")):
                        self.respond_json(400, {"error": "Chapter title contains offensive language. Upload blocked."})
                        return
                    for mat in chap.get("materials", []):
                        if contains_abusive_content(mat.get("title")) or contains_abusive_content(mat.get("description")):
                            self.respond_json(400, {"error": "Material details contain offensive language. Upload blocked."})
                            return
                        if mat.get("type") == "notes" and contains_abusive_content(mat.get("content")):
                            self.respond_json(400, {"error": "Notes content contains offensive language. Upload blocked."})
                            return
                for chap in chapters_data:
                    chap_id = f"chap-{random.randint(100, 999)}"
                    chap_obj = {
                        "id": chap_id,
                        "title": chap.get("title"),
                        "materials": []
                    }
                    for mat in chap.get("materials", []):
                        mat_id = f"mat-{random.randint(100, 999)}"
                        mat_obj = {
                            "id": mat_id,
                            "type": mat.get("type"),
                            "title": mat.get("title"),
                            "description": mat.get("description")
                        }
                        if mat.get("type") == "video":
                            mat_obj["url"] = mat.get("url")
                        elif mat.get("type") == "ppt":
                            mat_obj["slides"] = mat.get("slides", [])
                        elif mat.get("type") == "notes":
                            mat_obj["content"] = mat.get("content", "")
                        chap_obj["materials"].append(mat_obj)
                    new_course["chapters"].append(chap_obj)
            else:
                # Wrap legacy flat materials list in a default chapter
                for mat in materials:
                    if contains_abusive_content(mat.get("title")) or contains_abusive_content(mat.get("description")):
                        self.respond_json(400, {"error": "Material details contain offensive language. Upload blocked."})
                        return
                    if mat.get("type") == "notes" and contains_abusive_content(mat.get("content")):
                        self.respond_json(400, {"error": "Notes content contains offensive language. Upload blocked."})
                        return
                chap_id = f"chap-{random.randint(100, 999)}"
                chap_obj = {
                    "id": chap_id,
                    "title": "Introduction & Course Lectures",
                    "materials": []
                }
                for mat in materials:
                    mat_id = f"mat-{random.randint(100, 999)}"
                    mat_obj = {
                        "id": mat_id,
                        "type": mat.get("type"),
                        "title": mat.get("title"),
                        "description": mat.get("description")
                    }
                    if mat.get("type") == "video":
                        mat_obj["url"] = mat.get("url")
                    elif mat.get("type") == "ppt":
                        mat_obj["slides"] = mat.get("slides", [])
                    elif mat.get("type") == "notes":
                        mat_obj["content"] = mat.get("content", "")
                    chap_obj["materials"].append(mat_obj)
                new_course["chapters"].append(chap_obj)
            db["courses"].append(new_course)
            save_db(db)
            self.respond_json(201, {"message": "Course uploaded successfully!", "course": new_course})
        # 5.1 POST a new chapter to an existing course
        elif path.startswith("/api/courses/") and path.endswith("/chapters"):
            parts = path.split("/")
            course_id = parts[3]
            requester = self.headers.get("X-Username")
            if not requester:
                self.respond_json(400, {"error": "Requester username missing"})
                return
            courses = db.get("courses", [])
            course = next((c for c in courses if c["id"] == course_id), None)
            if not course:
                self.respond_json(404, {"error": "Course not found"})
                return
            if course.get("educatorUsername") != requester:
                self.respond_json(403, {"error": "Forbidden: You are not the publisher of this course"})
                return
            if len(course.get("chapters", [])) >= 10:
                self.respond_json(400, {"error": "A course can contain at most 10 chapters"})
                return
            chapter_title = data.get("title")
            if not chapter_title:
                self.respond_json(400, {"error": "Chapter title is required"})
                return
            if contains_abusive_content(chapter_title):
                self.respond_json(400, {"error": "Chapter title contains offensive language. Upload blocked."})
                return
            chap_id = f"chap-{random.randint(100, 999)}"
            new_chap = {
                "id": chap_id,
                "title": chapter_title,
                "materials": []
            }
            if "chapters" not in course:
                course["chapters"] = []
            course["chapters"].append(new_chap)
            save_db(db)
            self.respond_json(201, {"message": "Chapter added successfully!", "chapter": new_chap})
        # 5.2 POST a material to a specific chapter
        elif path.startswith("/api/courses/") and "/chapters/" in path and path.endswith("/materials"):
            parts = path.split("/")
            course_id = parts[3]
            chapter_id = parts[5]
            requester = self.headers.get("X-Username")
            if not requester:
                self.respond_json(400, {"error": "Requester username missing"})
                return
            courses = db.get("courses", [])
            course = next((c for c in courses if c["id"] == course_id), None)
            if not course:
                self.respond_json(404, {"error": "Course not found"})
                return
            if course.get("educatorUsername") != requester:
                self.respond_json(403, {"error": "Forbidden: You are not the publisher of this course"})
                return
            chapters = course.get("chapters", [])
            chapter = next((ch for ch in chapters if ch["id"] == chapter_id), None)
            if not chapter:
                self.respond_json(404, {"error": "Chapter not found"})
                return
            mat_type = data.get("type")
            mat_title = data.get("title")
            mat_desc = data.get("description")
            if not mat_type or not mat_title:
                self.respond_json(400, {"error": "Material type and title are required"})
                return
            if contains_abusive_content(mat_title) or contains_abusive_content(mat_desc):
                self.respond_json(400, {"error": "Material details contain offensive language. Upload blocked."})
                return
            mat_obj = {
                "id": f"mat-{random.randint(100, 999)}",
                "type": mat_type,
                "title": mat_title,
                "description": mat_desc
            }
            if mat_type == "video":
                mat_obj["url"] = data.get("url")
            elif mat_type == "ppt":
                mat_obj["slides"] = data.get("slides", [])
            elif mat_type == "notes":
                mat_obj["content"] = data.get("content", "")
                if contains_abusive_content(mat_obj["content"]):
                    self.respond_json(400, {"error": "Notes content contains offensive language. Upload blocked."})
                    return
            chapter["materials"].append(mat_obj)
            save_db(db)
            self.respond_json(201, {"message": "Material uploaded successfully!", "material": mat_obj})
        # 6. Post doubts / comments
        elif path == "/api/comments":
            material_id = data.get("materialId")
            user = data.get("user")
            text = data.get("text")
            if not material_id or not user or not text:
                self.respond_json(400, {"error": "Missing comment details"})
                return
            # Moderation filter
            if contains_abusive_content(text):
                self.respond_json(400, {"error": "Comment contains offensive language. Posting blocked."})
                return
            if "comments" not in db:
                db["comments"] = {}
            if material_id not in db["comments"]:
                db["comments"][material_id] = []
            comment_id = f"c-{random.randint(100, 999)}"
            import datetime
            new_comment = {
                "id": comment_id,
                "user": user,
                "text": text,
                "timestamp": datetime.datetime.utcnow().isoformat() + "Z"
            }
            db["comments"][material_id].append(new_comment)
            save_db(db)
            self.respond_json(201, {"message": "Comment posted!", "comment": new_comment})
        # 7. Update learner progress
        elif path == "/api/progress":
            username = data.get("username")
            course_id = data.get("courseId")
            percentage = data.get("percentage")
            if not username or not course_id or percentage is None:
                self.respond_json(400, {"error": "Missing progress details"})
                return
            if "progress" not in db:
                db["progress"] = {}
            if username not in db["progress"]:
                db["progress"][username] = {}
            # Save progress (keep highest progress)
            current = db["progress"][username].get(course_id, 0)
            db["progress"][username][course_id] = max(current, int(percentage))
            save_db(db)
            self.respond_json(200, {"message": "Progress updated!", "progress": db["progress"][username]})
        else:
            self.respond_json(404, {"error": "Not Found"})
    def do_PUT(self):
        db = load_db()
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length).decode('utf-8')
        
        try:
            data = json.loads(body) if body else {}
        except json.JSONDecodeError:
            self.respond_json(400, {"error": "Invalid JSON"})
            return
        path = self.path.split('?')[0]
        if path.startswith("/api/courses/"):
            course_id = path.split("/")[-1]
            requester = self.headers.get("X-Username")
            if not requester:
                self.respond_json(400, {"error": "Requester username missing"})
                return
            courses = db.get("courses", [])
            course_idx = -1
            for i, c in enumerate(courses):
                if c["id"] == course_id:
                    course_idx = i
                    break
            if course_idx == -1:
                self.respond_json(404, {"error": "Course not found"})
                return
            course = courses[course_idx]
            if course.get("educatorUsername") != requester:
                self.respond_json(403, {"error": "Forbidden: You are not the publisher of this course"})
                return
            title = data.get("title")
            description = data.get("description")
            chapters_data = data.get("chapters", [])
            skills = data.get("skills", [])
            exam = data.get("exam")
            if not title:
                self.respond_json(400, {"error": "Course title is required"})
                return
            # Check max 10 chapters
            if len(chapters_data) > 10:
                self.respond_json(400, {"error": "A course can contain at most 10 chapters"})
                return
            # Check moderation on course title / desc
            if contains_abusive_content(title) or contains_abusive_content(description):
                self.respond_json(400, {"error": "Content contains offensive language. Edit blocked."})
                return
            # Check moderation on chapters and materials
            for chap in chapters_data:
                if contains_abusive_content(chap.get("title")):
                    self.respond_json(400, {"error": "Chapter title contains offensive language. Edit blocked."})
                    return
                for mat in chap.get("materials", []):
                    if contains_abusive_content(mat.get("title")) or contains_abusive_content(mat.get("description")):
                        self.respond_json(400, {"error": "Material details contain offensive language. Edit blocked."})
                        return
                    if mat.get("type") == "notes" and contains_abusive_content(mat.get("content")):
                        self.respond_json(400, {"error": "Notes content contains offensive language. Edit blocked."})
                        return
            # Update course object
            course["title"] = title
            course["description"] = description
            course["skills"] = skills
            course["chapters"] = chapters_data
            if exam:
                course["exam"] = exam
            save_db(db)
            self.respond_json(200, {"message": "Course updated successfully!", "course": course})
        else:
            self.respond_json(404, {"error": "Not Found"})
    def do_DELETE(self):
        db = load_db()
        path = self.path.split('?')[0]
        if path.startswith("/api/courses/"):
            course_id = path.split("/")[-1]
            requester = self.headers.get("X-Username")
            if not requester:
                self.respond_json(400, {"error": "Requester username missing"})
                return
            courses = db.get("courses", [])
            course = next((c for c in courses if c["id"] == course_id), None)
            if not course:
                self.respond_json(404, {"error": "Course not found"})
                return
            if course.get("educatorUsername") != requester:
                self.respond_json(403, {"error": "Forbidden: You are not the publisher of this course"})
                return
            db["courses"] = [c for c in courses if c["id"] != course_id]
            save_db(db)
            self.respond_json(200, {"message": "Course deleted successfully!"})
        else:
            self.respond_json(404, {"error": "Not Found"})
if __name__ == "__main__":
    server = HTTPServer(("localhost", PORT), APIHandler)
    print(f"Server starting on http://localhost:{PORT} ...")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server...")
        server.server_close()
