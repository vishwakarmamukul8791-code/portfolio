# Portfolio notes

## TCS experience
Mukul has worked as a Product Engineer (AI/ML) at Tata Consultancy Services in Gurugram since June 2025. In Financial Services, his work spans defect similarity search, the BaNCS documentation assistant and a payment-processing workflow.

## Defect similarity search
Mukul built a Flask search API that helps engineers find earlier defects by ID or description. BM25 and word- and character-level TF-IDF shortlist 20 candidates. Word2Vec and WordNet help rerank them into the top five matches, each with a relevance score from 0 to 100. The API handles missing data and returns structured JSON.

## BaNCS knowledge assistant
On the team that built the TCS BaNCS banking documentation assistant, Mukul connected retrieved passages to the LLM, helped build the user Q&A workflow and checked the answers against source documents. He also built admin controls for user access and timestamped search history.

## TCS payment workflow
MUKUL implemented the human-approval API for a team payment-processing workflow at TCS. For payments requiring review, the API recorded the reviewer’s decision before processing continued.

## Independent projects
MUKUL built ResolveIQ to investigate IT incidents using a knowledge base, and PayPilot AI to explore controlled payment execution with a LangGraph agent.

## ResolveIQ
ResolveIQ finds evidence for IT incident questions using keyword and vector search. It combines the rankings, optionally reranks candidates and gives a cited answer when the evidence is strong enough.

On 21 labeled queries, hybrid retrieval put the expected result first in 19 cases. BM25 alone did so in 18. All 21 expected results appeared in the top five with hybrid retrieval.

## PayPilot AI
PayPilot AI is an independent payment simulator. LangGraph turns a plain-language request into structured intent and routes it through policy checks and human approval when required.

Before a simulated debit, the backend checks the balance, limits and destination again. Idempotency prevents duplicate execution, and an audit trail records the decision.

The agent-workflow suite includes 46 test cases. They cover approval decisions, duplicate approvals, policy limits and rollback when execution fails.

## Hometown
MUKUL’s hometown is Najibabad, in Bijnor district, Uttar Pradesh.

## Why should we hire Mukul?
Mukul brings experience in both search quality and the APIs engineers use. At TCS, he built a Flask API that lets engineers look up similar historical defects. In his independent project ResolveIQ, he also measured retrieval quality. Across 21 labeled queries, hybrid retrieval ranked the expected result first 19 times, compared with 18 for BM25 alone.

## Tell me about Mukul
Mukul is a Product Engineer (AI/ML) at TCS. He builds Python APIs and search systems, including a defect lookup tool and part of the BaNCS documentation assistant. Outside work, he built ResolveIQ for incident investigation and PayPilot AI to explore how an agent can handle simulated payments with human approval.

## What are Mukul’s strengths?
Mukul’s strengths include turning search methods into usable APIs and checking whether the results answer the question. For example, his defect search API accepts either an ID or a description and returns ranked matches even when fields are missing. On the BaNCS assistant, he manually checked generated answers against banking documentation.

## How does Mukul work on a team?
The BaNCS assistant was a team project. Mukul’s part was connecting retrieved documentation to the LLM, contributing to the user Q&A flow and implementing admin controls for access and search history. He checked generated answers against the original passages.

## How does Mukul measure impact?
On ResolveIQ, Mukul evaluated retrieval on 21 labeled incident queries. The expected result ranked first for 19 queries with hybrid search and 18 with BM25 alone. With hybrid search, the expected result appeared in the top five for all 21 queries.

## What roles is Mukul interested in?
Mukul is open to AI/ML and Generative AI engineering roles. His experience is particularly relevant to teams building retrieval systems, assistants that cite their sources and Python APIs that serve model or search results.
