from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
import os

def get_llm():
    return ChatGoogleGenerativeAI(
        model="gemini-3.8-flash",
        google_api_key=os.getenv("GOOGLE_API_KEY"),
        temperature=0.3
    )

def analyze_all(transcript: str) -> dict:
    llm = get_llm()
    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are an expert meeting analyst. Analyze the provided meeting transcript and extract the following information. 
Format your response exactly as the following JSON structure:
{{
  "title": "A short professional meeting title (max 8 words)",
  "summary": "A concise, professional meeting summary in bullet points",
  "action_items": "A numbered list of action items with owner and deadline. If none, say 'No action items found.'",
  "key_decisions": "A numbered list of key decisions. If none, say 'No key decisions found.'",
  "open_questions": "A numbered list of open questions. If none, say 'No open questions found.'"
}}
Return ONLY valid JSON without any markdown formatting blocks."""),
        ("human", "{text}")
    ])
    chain = prompt | llm | JsonOutputParser()
    return chain.invoke({"text": transcript[:500000]})
