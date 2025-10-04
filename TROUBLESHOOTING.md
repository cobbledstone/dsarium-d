# DSARIUM Troubleshooting Guide

## Common Issues & Solutions

### 🔴 Backend Server Issues

#### Problem: Backend won't start
```
Error: Cannot find module 'express'
```

**Solution:**
```bash
cd backend_dsarium/dsarium_server
npm install
node index.js
```

#### Problem: Port 3000 already in use
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or change port in index.js:
const port = 3001;  // Use different port
```

#### Problem: Backend not responding
```bash
# Test backend health
curl http://localhost:3000/

# Should return: "Hello Express!"
# If not, check if server is running
```

---

### 🔴 Frontend Server Issues

#### Problem: Frontend won't start
```
'vite' is not recognized as an internal or external command
```

**Solution:**
```bash
cd dsarium
npm install
npm run dev
```

#### Problem: PowerShell execution policy error
```
npm.ps1 cannot be loaded because running scripts is disabled
```

**Solution:**
```bash
# Use cmd instead
cmd /c npm run dev

# Or change PowerShell policy (admin required)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

#### Problem: Port 5173 already in use
```
Error: Port 5173 is already in use
```

**Solution:**
```bash
# Vite will automatically try next port (5174, 5175, etc.)
# Or kill existing process:
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

---

### 🔴 CORS Issues

#### Problem: CORS error in browser console
```
Access to fetch at 'http://localhost:3000/run' from origin 
'http://localhost:5174' has been blocked by CORS policy
```

**Solution:**
Update `backend_dsarium/dsarium_server/index.js`:
```javascript
// Add your frontend port to CORS whitelist
if (origin === 'http://localhost:5173' || 
    origin === 'http://127.0.0.1:5173' ||
    origin === 'http://localhost:5174') {  // Add this line
  res.header('Access-Control-Allow-Origin', origin);
}
```

---

### 🔴 Code Execution Issues

#### Problem: Code compiles but gives wrong output
```
Wrong output.
Expected: 14
Got: 7
```

**Solution:**
- Check your C code logic
- Verify scanf format specifiers match input
- Ensure printf format matches expected output exactly
- Check for newline characters (`\n`)

#### Problem: Compilation error
```
stderr: source.c:1:1: error: expected identifier or '(' before 'int'
```

**Solution:**
- Check C syntax
- Ensure all `#include` statements are at the top
- Verify all braces `{}` are balanced
- Check for missing semicolons

#### Problem: Runtime error
```
status: Runtime Error (NZEC)
```

**Solution:**
- Check array bounds (no out-of-bounds access)
- Verify scanf reads correct number of inputs
- Ensure no division by zero
- Check for infinite loops

#### Problem: Time Limit Exceeded
```
status: Time Limit Exceeded
```

**Solution:**
- Optimize algorithm (reduce time complexity)
- Remove infinite loops
- Check for unnecessary nested loops
- Judge0 has ~2 second time limit

---

### 🔴 Judge0 API Issues

#### Problem: Judge0 returns error
```
Judge0 error 503: Service Unavailable
```

**Solution:**
- Public Judge0 CE may be down temporarily
- Wait a few minutes and retry
- Check Judge0 status: https://ce.judge0.com
- Consider using RapidAPI Judge0 for reliability

#### Problem: Rate limit exceeded
```
Judge0 error 429: Too Many Requests
```

**Solution:**
- Public CE has rate limits
- Wait before retrying
- For production, use RapidAPI Judge0:
  ```bash
  # Set environment variables
  JUDGE0_HOST=judge0-ce.p.rapidapi.com
  JUDGE0_KEY=your_rapidapi_key
  ```

---

### 🔴 Game Logic Issues

#### Problem: Level won't unlock after victory
**Check:**
- Victory modal appeared?
- Clicked "Return to Map" button?
- Check browser console for errors

**Solution:**
```javascript
// In App.jsx, verify onResult function is called
onResult(true);  // Should be called on correct answer
```

#### Problem: Lives not decreasing
**Check:**
- `onLoseLife()` function is called on wrong answer
- Lives display component is rendering

**Solution:**
```javascript
// In Level component, verify:
onLoseLife();  // Called when output doesn't match
```

#### Problem: Code editor loses content
**Solution:**
- State is managed by React
- Don't refresh page during level
- Code is reset when entering new level (by design)

---

### 🔴 Browser Issues

#### Problem: Page not loading
**Check:**
1. Frontend server running? `curl http://localhost:5173/`
2. Browser console for errors (F12)
3. Network tab shows requests?

#### Problem: Fetch request fails
```
TypeError: Failed to fetch
```

**Solution:**
1. Verify backend is running: `curl http://localhost:3000/`
2. Check network tab for actual error
3. Verify URL is correct: `http://localhost:3000/run`
4. Check CORS configuration

---

### 🔴 Data Issues

#### Problem: Level not showing correct test case
**Check `src/data.js`:**
```javascript
{
  id: "prim-int",
  test: { 
    input: "7\n",      // Must include \n if needed
    expected: "14\n"   // Must match exactly
  }
}
```

#### Problem: Visualizer not showing
**Solution:**
- Visualizers only work for Contigua Isle (arrays)
- Check `level.viz` is defined in data.js
- Verify `ArrayVisualizer` component exists

---

### 🔴 Testing & Debugging

#### Test Backend Directly
```bash
# Create test file
echo '{"language":"c","code":"#include <stdio.h>\nint main(){\n  printf(\"Hello\\n\");\n  return 0;\n}","stdin":""}' > test.json

# Send request
Invoke-RestMethod -Uri "http://localhost:3000/run" -Method POST -ContentType "application/json" -Body (Get-Content test.json -Raw)
```

#### Check Server Logs
```bash
# Backend logs appear in terminal where you ran:
node index.js

# Frontend logs appear in browser console (F12)
```

#### Enable Verbose Logging
Add to `index.js`:
```javascript
app.post('/run', async (req, res) => {
  console.log('Received request:', req.body);  // Add this
  // ... rest of code
  console.log('Sending response:', result);    // Add this
});
```

---

### 🔴 Performance Issues

#### Problem: Slow compilation
**Causes:**
- Judge0 public CE can be slow during peak times
- Network latency
- Large code files

**Solutions:**
- Use RapidAPI Judge0 for faster response
- Optimize code before running
- Check internet connection

#### Problem: Frontend lag
**Solutions:**
- Close unnecessary browser tabs
- Check browser console for errors
- Reduce visualizer complexity
- Clear browser cache

---

### 🔴 Environment Issues

#### Problem: Node.js not found
```
'node' is not recognized as an internal or external command
```

**Solution:**
```bash
# Install Node.js from https://nodejs.org/
# Verify installation:
node --version
npm --version
```

#### Problem: npm packages not installing
```
npm ERR! network request failed
```

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Try again
npm install

# Or use different registry
npm install --registry=https://registry.npmjs.org/
```

---

### 🔴 Quick Diagnostic Checklist

Run these commands to verify everything:

```bash
# 1. Check Node.js
node --version
npm --version

# 2. Check backend
curl http://localhost:3000/

# 3. Check frontend
curl http://localhost:5173/

# 4. Test backend API
Invoke-RestMethod -Uri "http://localhost:3000/run" -Method POST -ContentType "application/json" -Body '{"language":"c","code":"#include <stdio.h>\nint main(){\n  printf(\"Test\\n\");\n  return 0;\n}","stdin":""}'

# 5. Check for port conflicts
netstat -ano | findstr :3000
netstat -ano | findstr :5173
```

**Expected Results:**
1. Node v16+ and npm v8+
2. "Hello Express!"
3. HTML content
4. JSON with stdout: "Test\n"
5. One process per port

---

### 🔴 Still Having Issues?

1. **Check all servers are running:**
   - Backend: `node index.js` in `backend_dsarium/dsarium_server/`
   - Frontend: `npm run dev` in `dsarium/`

2. **Verify file structure:**
   ```
   dsarium/
   ├── src/
   │   ├── App.jsx
   │   └── data.js
   └── backend_dsarium/
       └── dsarium_server/
           └── index.js
   ```

3. **Check browser console (F12)** for JavaScript errors

4. **Check terminal output** for server errors

5. **Restart everything:**
   ```bash
   # Stop all servers (Ctrl+C)
   # Start backend
   cd backend_dsarium/dsarium_server
   node index.js
   
   # In new terminal, start frontend
   cd dsarium
   npm run dev
   ```

---

### 📞 Debug Information to Collect

If you need help, gather this info:

1. **Node/npm versions:**
   ```bash
   node --version
   npm --version
   ```

2. **Server status:**
   ```bash
   curl http://localhost:3000/
   curl http://localhost:5173/
   ```

3. **Error messages:**
   - Terminal output (backend)
   - Browser console (frontend)
   - Network tab (browser F12)

4. **Test request:**
   ```bash
   curl -X POST http://localhost:3000/run -H "Content-Type: application/json" -d '{"language":"c","code":"#include <stdio.h>\nint main(){ return 0; }","stdin":""}'
   ```

---

**Most issues can be resolved by restarting both servers and clearing browser cache!** 🔄
