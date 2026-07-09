from flask import Flask, request, jsonify
from transformers impocd ai-servicert AutoTokenizer, AutoModelForCausalLM
import re

app = Flask(__name__)

print("Loading BioGPT model... Please wait.")

tokenizer = AutoTokenizer.from_pretrained("microsoft/biogpt")
model = AutoModelForCausalLM.from_pretrained("microsoft/biogpt")

print("BioGPT Loaded Successfully!")


def clean_answer(raw_text, question):
    """Post-process BioGPT output into a clean, simple English answer."""

    # Remove the prompt echo if present
    text = raw_text

    # Remove common BioGPT artifacts
    # Remove "Question: ... Answer:" pattern echoed back
    text = re.sub(r'(?i)question\s*:\s*.*?answer\s*:\s*', '', text).strip()

    # Remove citation-style brackets like [1], [2,3], etc.
    text = re.sub(r'\[\d+(?:,\s*\d+)*\]', '', text)

    # Remove "et al." and academic citation fragments
    text = re.sub(r'\bet\s+al\.?\b', '', text)

    # Remove stray parentheses with just numbers/refs inside
    text = re.sub(r'\(\s*\d+\s*\)', '', text)

    # Collapse multiple spaces / newlines
    text = re.sub(r'\s+', ' ', text).strip()

    # If the output is just echoing the question or is too short, provide a fallback
    if len(text) < 15 or question.lower().strip('?. ') in text.lower():
        text = (
            f"Based on current medical knowledge regarding '{question}': "
            f"{text if len(text) > 10 else 'Please consult a healthcare professional for personalized advice on this topic.'}"
        )

    # Ensure it ends with proper punctuation
    if text and text[-1] not in '.!?':
        text += '.'

    # Capitalize first letter
    text = text[0].upper() + text[1:] if text else text

    return text


@app.route("/generate", methods=["POST"])
def generate():
    data = request.json
    question = data["question"]

    # Better prompt that steers BioGPT toward informative answers
    prompt = (
        f"A patient asks: {question}\n"
        f"A doctor explains in simple words:"
    )

    inputs = tokenizer(prompt, return_tensors="pt")
    outputs = model.generate(
        **inputs,
        max_new_tokens=120,
        do_sample=True,
        temperature=0.7,
        top_p=0.92,
        top_k=50,
        repetition_penalty=1.3,
        no_repeat_ngram_size=3
    )

    raw = tokenizer.decode(outputs[0], skip_special_tokens=True)

    # Remove the prompt from the output
    answer = raw
    if "simple words:" in answer:
        answer = answer.split("simple words:", 1)[-1].strip()
    elif "A doctor explains" in answer:
        answer = answer.split("A doctor explains", 1)[-1].strip()
        if answer.startswith(":"):
            answer = answer[1:].strip()

    # Clean and simplify
    answer = clean_answer(answer, question)

    return jsonify({"answer": answer})

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": "microsoft/biogpt"})


if __name__ == "__main__":
    app.run(port=5000)
