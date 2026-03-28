from fastapi import FastAPI
from pydantic import BaseModel
import networkx as nx
import ollama

app = FastAPI()

class Transaction(BaseModel):
    sender: str
    receiver: str

class TransactionRequest(BaseModel):
    transactions: list[Transaction]


@app.post("/analyze")
def analyze(data: TransactionRequest):
    G = nx.DiGraph()

    edges = [] 

    # Build graph
    for txn in data.transactions:
        G.add_edge(txn.sender, txn.receiver)

        edges.append({         
            "source": txn.sender,
            "target": txn.receiver
        })

    # Detect cycles
    cycles = list(nx.simple_cycles(G))

    # Suspicious accounts
    suspicious_accounts = set()
    for cycle in cycles:
        for node in cycle:
            suspicious_accounts.add(node)

    # 🔥 AI EXPLANATION
    prompt = f"""
    You are a financial fraud analyst.

    Given these transaction cycles:
    {cycles}

    Explain in simple terms if this indicates suspicious activity like money laundering.
    """

    try:
        ai_response = ollama.chat(
            model="llama3",
            messages=[{"role": "user", "content": prompt}]
        )
        explanation = ai_response["message"]["content"]
    except:
        explanation = "AI unavailable. Showing basic analysis."

    return {
        "cycles": cycles,
        "edges": edges,  
        "suspicious_accounts": list(suspicious_accounts),
        "ai_explanation": explanation
    }