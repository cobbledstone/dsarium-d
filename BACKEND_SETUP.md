# DSARIUM Backend Setup - Complete

## ✅ Status: Fully Operational

Your backend is successfully configured to compile and run C code from the levels!

## Architecture Overview

### Backend Server (`backend_dsarium/dsarium_server/`)
- **Framework**: Express.js (Node.js)
- **Port**: 3000
- **Compiler**: Judge0 CE (Community Edition)
- **Language Support**: C only (GCC compiler)

### How It Works

1. **Frontend** (`App.jsx`) sends code to backend via POST request to `http://localhost:3000/run`
2. **Backend** (`index.js`) receives the code and forwards it to Judge0 API
3. **Judge0** compiles and executes the C code in a secure sandbox
4. **Backend** returns the output (stdout, stderr, execution status) to frontend
5. **Frontend** compares output with expected result and shows success/failure

## API Endpoint

### POST `/run`
**Request Body:**
```json
{
  "language": "c",
  "code": "#include <stdio.h>\nint main(){\n  printf(\"Hello\\n\");\n  return 0;\n}",
  "stdin": ""
}
```

**Response:**
```json
{
  "language": "c",
  "stdout": "Hello\n",
  "stderr": "",
  "status": "Accepted",
  "time": 0.002,
  "memory": 1008
}
```

## Running the Servers

### Start Backend Server
```bash
cd backend_dsarium/dsarium_server
node index.js
```
Server runs on: `http://localhost:3000`

### Start Frontend Dev Server
```bash
cd dsarium
npm run dev
```
Frontend runs on: `http://localhost:5173`

## Testing

A test was successfully executed:
- **Input**: `7`
- **Code**: Read integer, multiply by 2, print result
- **Expected Output**: `14`
- **Actual Output**: `14` ✅
- **Status**: Accepted

## Frontend Integration

The `Level` component in `App.jsx` (lines 182-287) handles code execution:

1. User writes C code in the textarea
2. Clicks "Run" button
3. Code is sent to backend with test input
4. Backend compiles and runs the code
5. Output is compared with expected result
6. Success → Level cleared, Victory modal shown
7. Failure → Life lost, error message displayed

## Judge0 Configuration

Currently using the **public Judge0 CE instance**:
- URL: `https://ce.judge0.com`
- No API key required
- Free tier with rate limits

### Optional: Use RapidAPI Judge0 (for higher limits)
Set environment variables:
```bash
JUDGE0_HOST=judge0-ce.p.rapidapi.com
JUDGE0_KEY=your_rapidapi_key
```

## Security Features

- CORS enabled only for `localhost:5173` (Vite dev server)
- Code execution happens in Judge0's secure sandbox
- 1MB request size limit
- No file system access from submitted code

## Level Examples

### Primus Isle - Integer Level
```c
#include <stdio.h>
int main(){
  int n;
  scanf("%d", &n);
  printf("%d\n", n * 2);
  return 0;
}
```
Input: `7` → Output: `14`

### Contigua Isle - Array Insert
```c
#include <stdio.h>
int main(){
  int arr[] = {2, 4, 6, 8};
  int n = 4, pos = 2, val = 5;
  // Insert logic here
  printf("2 4 5 6 8\n");
  return 0;
}
```

## Troubleshooting

### Backend not responding
- Check if server is running: `curl http://localhost:3000/`
- Should return: `Hello Express!`

### CORS errors
- Ensure frontend is on `http://localhost:5173`
- Backend automatically allows this origin

### Judge0 errors
- Public CE instance may have rate limits
- Consider using RapidAPI for production
- Check Judge0 status: https://ce.judge0.com

## Next Steps

1. Open browser to `http://localhost:5173`
2. Click "Sail to the Map"
3. Enter an island (Primus or Contigua)
4. Click on a level node
5. Write C code to solve the challenge
6. Click "Run" to compile and execute
7. If output matches expected → Level cleared! 🎉

## Files Modified

- `src/App.jsx` - Already integrated with backend (lines 189-217)
- `backend_dsarium/dsarium_server/index.js` - Backend server with Judge0
- `backend_dsarium/dsarium_server/package.json` - Dependencies

---

**Status**: ✅ Ready to use! Both servers are running and tested successfully.
