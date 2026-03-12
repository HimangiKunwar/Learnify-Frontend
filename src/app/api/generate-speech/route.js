// File: src/app/api/generate-speech/route.js
// Make sure this file is in the correct location!

export async function POST(request) {
  try {
    const { text, voice } = await request.json();

    // Get API key from server environment
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

    // DEBUG: Log all environment variables (remove after fixing)
    console.log('🔍 DEBUG: All env vars:', Object.keys(process.env).filter(k => k.includes('OPENAI')));
    console.log('🔍 DEBUG: OPENAI_API_KEY exists:', !!OPENAI_API_KEY);
    console.log('🔍 DEBUG: OPENAI_API_KEY length:', OPENAI_API_KEY?.length);
    console.log('🔍 DEBUG: OPENAI_API_KEY starts with sk-:', OPENAI_API_KEY?.startsWith('sk-'));

    if (!OPENAI_API_KEY) {
      console.error('❌ OpenAI API key not found in environment variables');
      console.error('📁 Current working directory:', process.cwd());
      console.error('🔍 Available env vars:', Object.keys(process.env).join(', '));
      
      return Response.json(
        { 
          error: 'OpenAI API key not configured. Please add OPENAI_API_KEY to .env.local and restart server.',
          debug: {
            cwd: process.cwd(),
            envVars: Object.keys(process.env).filter(k => k.includes('NEXT') || k.includes('OPENAI'))
          }
        },
        { status: 500 }
      );
    }

    console.log('🎤 Calling OpenAI TTS API...');

    // Call OpenAI TTS API
    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'tts-1',
        input: text,
        voice: voice,
        speed: 0.95
      }),
    });

    console.log('📡 OpenAI Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ OpenAI API Error:', errorText);
      
      let errorMessage = 'Failed to generate audio';
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.error?.message || errorMessage;
      } catch (e) {
        errorMessage = errorText || errorMessage;
      }
      
      return Response.json(
        { error: errorMessage },
        { status: response.status }
      );
    }

    // Get audio data
    const audioArrayBuffer = await response.arrayBuffer();
    console.log('✅ Audio generated:', audioArrayBuffer.byteLength, 'bytes');

    // Return audio as Response
    return new Response(audioArrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioArrayBuffer.byteLength.toString(),
      },
    });

  } catch (error) {
    console.error('❌ Server error:', error);
    console.error('❌ Error stack:', error.stack);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// Add a GET handler to test if the route exists
export async function GET() {
  return Response.json({ 
    message: 'TTS API endpoint is working! Use POST to generate speech.',
    status: 'ok' 
  });
}