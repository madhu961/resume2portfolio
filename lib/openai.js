import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
})

export async function extractResumeWithAI(resumeText) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        {
          role: 'system',
          content: `You are an expert resume parser. Extract all relevant information from the resume text and return it as a valid JSON object following this exact schema:

{
  "basics": {
    "name": "string",
    "title": "string",
    "location": "string",
    "email": "string",
    "phone": "string",
    "links": {
      "linkedin": "string or empty",
      "github": "string or empty",
      "website": "string or empty"
    }
  },
  "summary": "string - professional summary",
  "skills": {
    "languages": ["array of programming languages"],
    "frameworks": ["array of frameworks"],
    "data": ["array of data tools"],
    "cloud": ["array of cloud services"],
    "tools": ["array of other tools"]
  },
  "experience": [
    {
      "company": "string",
      "role": "string",
      "location": "string",
      "start": "string (e.g., Jan 2020)",
      "end": "string (e.g., Present or Dec 2023)",
      "bullets": ["array of achievement bullets"]
    }
  ],
  "projects": [
    {
      "name": "string",
      "description": "string",
      "tech": ["array of technologies"],
      "link": "string or empty"
    }
  ],
  "education": [
    {
      "school": "string",
      "degree": "string",
      "start": "string",
      "end": "string"
    }
  ],
  "certifications": ["array of certification strings"]
}

Rules:
- Extract ALL available information
- For missing fields, use empty strings or empty arrays
- Infer job titles and dates when possible
- Clean and professionalize the content
- Return ONLY the JSON object, no markdown or explanation`
        },
        {
          role: 'user',
          content: `Parse this resume and extract structured data:\n\n${resumeText}`
        }
      ],
      temperature: 0.3,
      max_tokens: 4000,
    })

    const content = response.choices[0]?.message?.content
    if (!content) throw new Error('No response from AI')

    // Clean and parse JSON
    let jsonStr = content.trim()
    if (jsonStr.startsWith('```json')) jsonStr = jsonStr.slice(7)
    if (jsonStr.startsWith('```')) jsonStr = jsonStr.slice(3)
    if (jsonStr.endsWith('```')) jsonStr = jsonStr.slice(0, -3)
    jsonStr = jsonStr.trim()

    return JSON.parse(jsonStr)
  } catch (error) {
    console.error('AI extraction error:', error)
    throw error
  }
}

export async function enhanceResumeContent(extractedData) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        {
          role: 'system',
          content: `You are a professional resume writer. Enhance the provided resume data to be more impactful and professional. 

Rules:
- Keep all factual information accurate
- Improve bullet points to be action-oriented
- Make the summary compelling
- Use power verbs
- Quantify achievements where possible
- Return the SAME JSON structure with enhanced content`
        },
        {
          role: 'user',
          content: `Enhance this resume data:\n\n${JSON.stringify(extractedData, null, 2)}`
        }
      ],
      temperature: 0.5,
      max_tokens: 4000,
    })

    const content = response.choices[0]?.message?.content
    if (!content) return extractedData

    let jsonStr = content.trim()
    if (jsonStr.startsWith('```json')) jsonStr = jsonStr.slice(7)
    if (jsonStr.startsWith('```')) jsonStr = jsonStr.slice(3)
    if (jsonStr.endsWith('```')) jsonStr = jsonStr.slice(0, -3)
    jsonStr = jsonStr.trim()

    return JSON.parse(jsonStr)
  } catch (error) {
    console.error('AI enhancement error:', error)
    return extractedData
  }
}

export default openai
