# FinRAG Project Handoff

## Current Status

We have successfully built the complete Next.js frontend for FinRAG according to the specifications in `ui.txt` (Sections 1-10 are 100% complete). The UI is fully functional and successfully tested in mock mode.

We also completed the API integration (Section 12) with the following key fixes:
1. **API Layer (`lib/api.ts`)**: Rewritten to correctly connect to the live backend.
   - Using the correct streaming endpoint (`/api/v1/query/stream`).
   - Using the correct `Authorization: Bearer <token>` header.
   - Parsing the Server-Sent Events (SSE) named events (`event: answer_chunk`, `event: citation`, etc.) instead of generic JSON blobs.
   - Correctly mapping the backend `CitationResponse` (which uses `filing_reference`) to the frontend's `Citation` interface (which splits it into `ticker` and `filing_type`).
2. **Environment Configuration**: 
   - Discovered port 8000 was occupied by another project (ChainVigil). 
   - Started the FinRAG backend on **port 8002**. 
   - Updated `finrag-ui/.env.local` to point `NEXT_PUBLIC_API_URL` to `http://localhost:8002`.

## The Problem
While the frontend successfully connects to the backend and streams responses, the backend is currently returning "stub" or "declined" responses. **This is because the ChromaDB vector store is completely empty.** No EDGAR data has been ingested yet.

## Next Steps for Claude

Please resume development from here by executing the data ingestion and live demo verification (Section 12 of `ui.txt`):

1. **Ingest EDGAR Data:**
   Run the ingestion script for the demo companies. For example, to get Apple's latest 10-K:
   ```bash
   python3.11 scripts/ingest.py --ticker AAPL --filing-type 10-K --count 1
   ```

2. **Embed and Store in ChromaDB:**
   Process the downloaded raw filings into chunks and embed them into the vector store:
   ```bash
   python3.11 scripts/embed.py --all
   ```

3. **Restart the FinRAG Backend:**
   Right now, the backend is running but the RAG pipeline is disabled because of the environment variable `FINRAG_INIT_PIPELINE=false`. You need to restart the backend with the pipeline initialized so it loads the local embedding models and connects to ChromaDB.
   Ensure `.env` has `FINRAG_INIT_PIPELINE=true` (or pass it inline), and start it on port 8002:
   ```bash
   export FINRAG_INIT_PIPELINE=true
   python3.11 -m uvicorn "finrag.api.app:create_app" --factory --port 8002 --env-file .env
   ```

4. **Verify End-to-End Live Demo (Section 12):**
   With the Next.js dev server running on port 3000 (`npm run dev` in `finrag-ui`), run the final live demo queries defined in `ui.txt` (Section 12) via the browser UI to confirm the full system (Next.js -> FastAPI -> LangGraph -> Gemini -> Next.js) works flawlessly.
