# DSARIUM Architecture Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         DSARIUM GAME SYSTEM                          │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                          FRONTEND (React)                            │
│                        http://localhost:5173                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │   Intro     │→ │     Map      │→ │    Island    │               │
│  │   Screen    │  │   (Islands)  │  │    Detail    │               │
│  └─────────────┘  └──────────────┘  └──────────────┘               │
│                                              ↓                        │
│                                      ┌──────────────┐                │
│                                      │    Level     │                │
│                                      │   Screen     │                │
│                                      └──────────────┘                │
│                                              ↓                        │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  Level Component (App.jsx lines 182-287)                      │  │
│  │  ┌─────────────────────────────────────────────────────────┐  │  │
│  │  │  1. User writes C code in textarea                      │  │  │
│  │  │  2. User clicks "Run" button                            │  │  │
│  │  │  3. run() function executes:                            │  │  │
│  │  │     - Prepares payload: { language, code, stdin }       │  │  │
│  │  │     - Sends POST to http://localhost:3000/run           │  │  │
│  │  │     - Waits for response                                │  │  │
│  │  │  4. Compares output with expected result                │  │  │
│  │  │  5. Shows victory or error message                      │  │  │
│  │  └─────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                       │
└───────────────────────────────┬───────────────────────────────────────┘
                                │
                                │ HTTP POST /run
                                │ Content-Type: application/json
                                │ Body: { language: "c", code: "...", stdin: "..." }
                                │
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    BACKEND SERVER (Express.js)                       │
│                        http://localhost:3000                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  POST /run Endpoint (index.js lines 83-105)                   │  │
│  │  ┌─────────────────────────────────────────────────────────┐  │  │
│  │  │  1. Validate request (language must be "c")             │  │  │
│  │  │  2. Extract: code, stdin                                │  │  │
│  │  │  3. Call submitToJudge0C(code, stdin)                   │  │  │
│  │  │  4. Receive result from Judge0                          │  │  │
│  │  │  5. Return JSON response with stdout, stderr, status    │  │  │
│  │  └─────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  submitToJudge0C() Function (lines 42-81)                     │  │
│  │  ┌─────────────────────────────────────────────────────────┐  │  │
│  │  │  1. Encode code & stdin to base64                       │  │  │
│  │  │  2. Prepare payload:                                    │  │  │
│  │  │     - language_id: 50 (C/GCC)                           │  │  │
│  │  │     - source_code: base64(code)                         │  │  │
│  │  │     - stdin: base64(input)                              │  │  │
│  │  │  3. POST to Judge0 API with wait=true                   │  │  │
│  │  │  4. Decode base64 response (stdout, stderr)             │  │  │
│  │  │  5. Return structured result                            │  │  │
│  │  └─────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  Features:                                                            │
│  ✓ CORS enabled for localhost:5173                                   │
│  ✓ JSON body parsing (1MB limit)                                     │
│  ✓ Base64 encoding/decoding                                          │
│  ✓ Error handling                                                    │
│                                                                       │
└───────────────────────────────┬───────────────────────────────────────┘
                                │
                                │ HTTPS POST
                                │ https://ce.judge0.com/submissions?wait=true
                                │ Body: { language_id: 50, source_code, stdin }
                                │
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      JUDGE0 CE (Cloud Service)                       │
│                    https://ce.judge0.com                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  Code Execution Pipeline                                       │  │
│  │  ┌─────────────────────────────────────────────────────────┐  │  │
│  │  │  1. Receive submission                                   │  │  │
│  │  │  2. Decode base64 source code                            │  │  │
│  │  │  3. Create isolated sandbox environment                  │  │  │
│  │  │  4. Compile C code using GCC:                            │  │  │
│  │  │     $ gcc -o program source.c                            │  │  │
│  │  │  5. If compilation fails → return compile_output         │  │  │
│  │  │  6. If success → execute program:                        │  │  │
│  │  │     $ ./program < stdin                                  │  │  │
│  │  │  7. Capture stdout, stderr                               │  │  │
│  │  │  8. Measure execution time & memory                      │  │  │
│  │  │  9. Encode outputs to base64                             │  │  │
│  │  │  10. Return result with status                           │  │  │
│  │  └─────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  Security:                                                            │
│  ✓ Isolated containers (Docker)                                      │
│  ✓ Resource limits (CPU, memory, time)                               │
│  ✓ No network access from code                                       │
│  ✓ No file system persistence                                        │
│                                                                       │
│  Response Format:                                                     │
│  {                                                                    │
│    "stdout": "base64_encoded_output",                                │
│    "stderr": "base64_encoded_errors",                                │
│    "compile_output": "base64_encoded_compile_errors",                │
│    "status": { "id": 3, "description": "Accepted" },                 │
│    "time": "0.002",                                                   │
│    "memory": 1008                                                     │
│  }                                                                    │
│                                                                       │
└───────────────────────────────┬───────────────────────────────────────┘
                                │
                                │ Response flows back up the chain
                                │
                                ↓
                        Backend decodes & formats
                                ↓
                        Frontend receives result
                                ↓
                        Compare with expected output
                                ↓
                    ┌───────────────────────────┐
                    │  Match?                   │
                    └───────────┬───────────────┘
                                │
                ┌───────────────┴───────────────┐
                │                               │
                ↓                               ↓
        ┌─────────────┐               ┌─────────────┐
        │   SUCCESS   │               │   FAILURE   │
        │  ✓ Correct  │               │  ✗ Wrong    │
        │  ✓ Victory  │               │  ✗ Lose     │
        │  ✓ Unlock   │               │     Life    │
        └─────────────┘               └─────────────┘
```

## Data Flow Example: Integer Doubling Level

```
Step 1: User Input
┌────────────────────────────────────┐
│ Code Editor (Frontend)             │
│                                    │
│ #include <stdio.h>                 │
│ int main(){                        │
│   int n;                           │
│   scanf("%d", &n);                 │
│   printf("%d\n", n * 2);           │
│   return 0;                        │
│ }                                  │
│                                    │
│ Test Input: 7                      │
│ Expected Output: 14                │
└────────────────────────────────────┘
                ↓ User clicks "Run"

Step 2: Frontend → Backend
┌────────────────────────────────────┐
│ POST http://localhost:3000/run     │
│                                    │
│ {                                  │
│   "language": "c",                 │
│   "code": "#include <stdio.h>...", │
│   "stdin": "7"                     │
│ }                                  │
└────────────────────────────────────┘
                ↓

Step 3: Backend → Judge0
┌────────────────────────────────────┐
│ POST https://ce.judge0.com/...     │
│                                    │
│ {                                  │
│   "language_id": 50,               │
│   "source_code": "I2luY2x1ZGU...", │
│   "stdin": "Nw=="                  │
│ }                                  │
└────────────────────────────────────┘
                ↓

Step 4: Judge0 Processing
┌────────────────────────────────────┐
│ 1. Decode base64                   │
│ 2. gcc -o prog source.c            │
│ 3. echo "7" | ./prog               │
│ 4. Capture output: "14\n"          │
│ 5. Encode to base64                │
└────────────────────────────────────┘
                ↓

Step 5: Judge0 → Backend
┌────────────────────────────────────┐
│ {                                  │
│   "stdout": "MTQK",                │
│   "stderr": "",                    │
│   "status": {                      │
│     "description": "Accepted"      │
│   },                               │
│   "time": "0.002",                 │
│   "memory": 1008                   │
│ }                                  │
└────────────────────────────────────┘
                ↓

Step 6: Backend → Frontend
┌────────────────────────────────────┐
│ {                                  │
│   "language": "c",                 │
│   "stdout": "14\n",                │
│   "stderr": "",                    │
│   "status": "Accepted",            │
│   "time": 0.002,                   │
│   "memory": 1008                   │
│ }                                  │
└────────────────────────────────────┘
                ↓

Step 7: Frontend Validation
┌────────────────────────────────────┐
│ Expected: "14\n"                   │
│ Actual:   "14\n"                   │
│                                    │
│ Match: ✓ YES                       │
│                                    │
│ Action:                            │
│ - Show victory modal               │
│ - Unlock next level                │
│ - Reset lives to 5                 │
└────────────────────────────────────┘
```

## Component Hierarchy

```
App (src/App.jsx)
│
├─ Intro (screen === "intro")
│  └─ Brand, JackBox, Button
│
├─ Map (screen === "map")
│  └─ MapIsland × N
│     └─ Island cards (clickable)
│
├─ IslandDetail (screen === "island")
│  └─ Level nodes on map background
│     └─ Lackey/General badges
│
└─ Level (screen === "level")
   ├─ Left Pane
   │  ├─ JackBox (explanation)
   │  ├─ Visualizer (for array levels)
   │  └─ Test Input/Expected Output
   │
   ├─ Right Pane
   │  ├─ Code Editor (textarea)
   │  ├─ Run Button ← BACKEND INTEGRATION HERE
   │  └─ Output Display
   │
   └─ Victory Modal (conditional)
      └─ Return to Map button
```

## File Responsibilities

```
Frontend (src/)
├─ App.jsx
│  ├─ Game state management
│  ├─ Screen navigation
│  ├─ Level component with backend integration
│  └─ Victory/failure logic
│
├─ data.js
│  ├─ Island definitions
│  ├─ Level configurations
│  ├─ Test cases (input/expected)
│  └─ Helper functions
│
└─ visualizers.jsx
   └─ Array operation visualizations

Backend (backend_dsarium/dsarium_server/)
├─ index.js
│  ├─ Express server setup
│  ├─ CORS configuration
│  ├─ /run endpoint
│  ├─ Judge0 API integration
│  └─ Base64 encoding/decoding
│
└─ package.json
   └─ Dependencies (express)
```

## Technology Stack

```
┌─────────────────────────────────────┐
│         Frontend Stack              │
├─────────────────────────────────────┤
│ React 18         │ UI Framework     │
│ Vite             │ Build Tool       │
│ JavaScript (ES6) │ Language         │
│ CSS              │ Styling          │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│         Backend Stack               │
├─────────────────────────────────────┤
│ Node.js          │ Runtime          │
│ Express.js 5     │ Web Framework    │
│ Judge0 CE        │ Code Execution   │
│ GCC              │ C Compiler       │
└─────────────────────────────────────┘
```

---

**This architecture enables secure, real-time C code compilation and execution within a gamified learning environment!** 🎮🏴‍☠️
