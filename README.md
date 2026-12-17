# Paytm Kavach

[Try the live demo](https://mohdumair015.github.io/paytm-kavach/)

Kavach compares what a user says they intend to do with a simulated outgoing UPI request. It flags mismatches in direction, amount, recipient or payment frequency in English, Hindi and Kannada.

Built for the Paytm Build for India AI Hackathon in Bengaluru. This is an independent prototype. It cannot authorise transactions, verify identities, contact banks, or submit a fraud complaint.

## Run locally

Open `docs/index.html` in a current browser. No build or credentials are needed. For a local server run `python3 -m http.server 8080 --directory docs`. Typed inputs stay in memory on the page. Optional voice support uses browser speech recognition and may require HTTPS, microphone permission, a network connection and a supported language. Use fictional examples.

## A short live demo

1. Check the first request. Someone promises a refund while the payment sends ₹5,000 away. Cancel the simulated request.
2. Choose the café example, then check. Verify the displayed amount and payee independently. Edit the request to ₹3,500 and rerun the unchanged ₹350 intent to show a mismatch.
3. Switch to Hindi or Kannada and choose AutoPay. A one-time payment conflicts with a monthly debit.
4. Type “I got a call” for a clarification. Explain how tapping “Receive money” changes the result.

## Implementation

The classifier uses binary character n-grams of length 2 through 5, TF-IDF, and multiclass logistic regression on 206 hand-authored examples. Browser inference uses learned weights in docs/weights.js. Unknown or conflicting inputs can trigger a clarification. Additional rules compare amounts, payee mentions, direction, recurrence and some pressure cues. The model is small. Its output is not a fraud probability or safety guarantee. Complex instructions, mixed languages, names, transliteration, spelling variants and verbal amounts can be misread. The prototype has no screenshot analysis, transaction feed, backend, or continuous monitoring.

Run `node tests.cjs` to check the 12 localised presets and 20 behavioural cases. These are regression checks, not independent evidence of accuracy. To retrain, install scikit-learn and numpy and run `python3 train.py`, then rerun the checks. No training step is required to use the shipped model.

## Deployment

GitHub Pages serves the `/docs` folder on the `main` branch. All assets use relative paths.

## References

- https://www.npci.org.in/fraud-awareness
- https://ncrp-grievanceredressal.mha.gov.in/
- DM Sans licence included with the fonts in docs/OFL.txt.
