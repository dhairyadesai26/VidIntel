import os

os.environ["ANONYMIZED_TELEMETRY"] = "False"
os.environ["CHROMA_TELEMETRY"] = "false"

from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document

CHROMA_DIR="vector_db"
COLLECTION_NAME="meeting_transcripts_v3"

def get_embeddings():
    return GoogleGenerativeAIEmbeddings(
        model="models/gemini-embedding-001",
        google_api_key=os.getenv("GOOGLE_API_KEY")
    )

def build_vector_store(transcript:str)->Chroma:
    print("Building vector store...")

    splitter=RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50
    )

    chunks=splitter.split_text(transcript)

    docs=[
        Document(page_content=chunk,metadata={'chunk_index':i}) for i,chunk in enumerate(chunks)
    ]
    embeddings=get_embeddings()
    vector_store=Chroma.from_documents(
        documents=docs,
        embedding=embeddings,
        collection_name=COLLECTION_NAME,
        persist_directory=CHROMA_DIR

        
    )
    return vector_store

def load_vector_store()->Chroma:
    embeddings=get_embeddings()
    vector_store=Chroma(
        collection_name=COLLECTION_NAME,
        persist_directory=CHROMA_DIR,
        embedding_function=embeddings
    )
    return vector_store

def get_retriever(vector_store:Chroma,k:int=5):
    return vector_store.as_retriever(
        search_type="similarity",
        search_kwargs={"k":k}
    )
