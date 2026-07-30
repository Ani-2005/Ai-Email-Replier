import { useState } from 'react'
import axios from 'axios'
import './App.css'
import { Container, Typography, Box, TextField, FormControl,InputLabel,MenuItem,Select, Button, CircularProgress } from '@mui/material'

function App() {
  const[emailContent, setEmailContent] = useState('')
  const[tone, setTone] = useState('')
  const[generatedReply, setGeneratedReply] = useState('')
  const[loading, setLoading] = useState(false)
  const[error, setError] = useState(null)


  const handlesubmit = async () => {
    setLoading(true)
    setError(null)
    setGeneratedReply('')

    try {
      const response = await axios.post('http://localhost:8080/api/email/generate', {
        emailContent,
        tone
      }
    );
      
      setGeneratedReply(typeof response.data.reply === 'string' ? response.data.reply : JSON.stringify(response.data))
    } catch (error) {
      setError("An error occurred while generating the reply. Please try again.")
      console.error(error)
    }
     finally {
      setLoading(false)
    }


  }

  return (
    <>
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Email Reply Generator
        </Typography>
        <Box sx={{ mx: 3 }}>
          <TextField
           fullWidth
           multiline
           rows={6}
           label="Email Content"
           value={emailContent || ''}
           onChange={(e) => setEmailContent(e.target.value)}
           sx={{ mb: 2 }}
           />
           <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Tone(optional)</InputLabel>
            <Select value={tone ||''}
            label={"Tone (optional)"}
            onChange={(e)=>setTone(e.target.value)}
            >
              <MenuItem value="">None</MenuItem>
              <MenuItem value="professional">Professional</MenuItem>
              <MenuItem value="casual">Casual</MenuItem>
              <MenuItem value="friendly">Friendly</MenuItem>
            </Select>
           </FormControl>

           <Button variant="contained" onClick={handlesubmit} color="primary" disabled={!emailContent || loading}>
             {loading?<CircularProgress size={24} color="inherit"/>:"Generate Reply"}
           </Button>

        </Box>

        {error && (
          <Typography variant="body1" color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        ) }

        {generatedReply && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              Generated Reply:
            </Typography>
           <TextField
              fullWidth
              multiline
              rows={6}
              variant="outlined"
              value={generatedReply }
              inputProps={{ readOnly: true }}
            />
            <Button variant="outlined"
            sx={{ mt: 2 }}
            onClick={() => navigator.clipboard.writeText(generatedReply)}>
              Copy to Clipboard
            </Button>

          </Box>
        )}

      </Container>
    </>
  )
}

export default App
