# Portfolio notes

## TCS experience
MUKUL has worked as a Product Engineer in the AI/ML team at Tata Consultancy Services since June 2025. His work includes defect similarity search, the BaNCS documentation assistant and a team payment-processing workflow.

## Defect similarity search
An engineer enters a defect ID or description to find earlier defects with similar symptoms. MUKUL built a Flask API that shortlists 20 candidates, reranks them using Word2Vec and WordNet, and returns the top five matches with scores from 0 to 100. The API handles missing data and returns structured JSON.

## BaNCS knowledge assistant
MUKUL contributed to a team-built assistant for banking documentation. He developed admin workflows for user access and question history, integrated retrieved passages into the LLM answer flow and checked generated answers against the documentation.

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
