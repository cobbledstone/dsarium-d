# 🚀 Quick Start Guide - DSARIUM

## Your Backend is Ready! ✅

The backend can now **compile and run C code** from your game levels.

## How to Use

### 1. Start Both Servers (Already Running!)

**Backend Server** (Port 3000):
```bash
cd backend_dsarium/dsarium_server
node index.js
```
✅ Status: Running

**Frontend Server** (Port 5173):
```bash
cd dsarium
npm run dev
```
✅ Status: Running

### 2. Play the Game

1. Open browser: **http://localhost:5173**
2. Click **"Sail to the Map"**
3. Choose an island:
   - **Primus Isle** - Primitive types (int, string, float, bool)
   - **Contigua Isle** - Arrays (insert, delete, search, sort, traverse)
4. Click on a **level node** (lackey or general)
5. **Write C code** to solve the challenge
6. Click **"Run"** button
7. Backend compiles and executes your code
8. If output matches expected → **Level cleared!** 🎉

## Example: First Level (Integer Basics)

**Challenge**: Read an integer and print it doubled.

**Test Input**: `7`
**Expected Output**: `14`

**Solution**:
```c
#include <stdio.h>
int main(){
  int n;
  scanf("%d", &n);
  printf("%d\n", n * 2);
  return 0;
}
```

Click "Run" → Backend compiles → Executes with input `7` → Returns `14` → Victory! ✅

## What Happens Behind the Scenes

```
┌─────────────┐         ┌──────────────┐         ┌──────────┐
│   Browser   │  POST   │   Backend    │  API    │ Judge0   │
│ (Port 5173) │ ──────> │ (Port 3000)  │ ──────> │   CE     │
│             │         │              │         │          │
│  Your Code  │         │  Forwards    │         │ Compiles │
│  + Input    │         │  to Judge0   │         │ & Runs   │
│             │         │              │         │          │
│  <─────────────────────────────────────────────│  Output  │
│   Result    │         │              │         │          │
└─────────────┘         └──────────────┘         └──────────┘
```

## Testing the Backend Directly

You can test the backend API directly:

```bash
# Using PowerShell
Invoke-RestMethod -Uri "http://localhost:3000/run" -Method POST -ContentType "application/json" -Body (Get-Content "backend_dsarium/test_request.json" -Raw)
```

Or create your own test:
```json
{
  "language": "c",
  "code": "#include <stdio.h>\nint main(){\n  printf(\"Hello DSARIUM!\\n\");\n  return 0;\n}",
  "stdin": ""
}
```

## Key Features

✅ **Automatic Compilation** - No need to install GCC locally
✅ **Secure Execution** - Code runs in Judge0's sandbox
✅ **Real-time Feedback** - See output, errors, and execution time
✅ **Life System** - Wrong answers cost lives
✅ **Progressive Unlocking** - Beat levels to unlock next challenges

## Troubleshooting

**Backend not responding?**
```bash
curl http://localhost:3000/
# Should return: "Hello Express!"
```

**Frontend not loading?**
```bash
curl http://localhost:5173/
# Should return HTML
```

**Code not running?**
- Check browser console (F12) for errors
- Verify both servers are running
- Ensure code is valid C syntax

## Files You Can Modify

- **`src/data.js`** - Add new islands, levels, challenges
- **`src/App.jsx`** - Modify game UI and logic
- **`backend_dsarium/dsarium_server/index.js`** - Customize backend behavior

## Have Fun! 🏴‍☠️

Sail the seas, defeat the lackeys, conquer the generals, and face the demon king Anosiliyo!

---

**Need help?** Check `BACKEND_SETUP.md` for detailed documentation.
