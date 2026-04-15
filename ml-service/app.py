from flask import Flask, request, jsonify
import pickle

app = Flask(__name__)

# Load model and vectorizer
model = pickle.load(open("model.pkl", "rb"))
vectorizer = pickle.load(open("vectorizer.pkl", "rb"))

@app.route("/predict", methods=["POST"])
def predict():
    data = request.json["message"]

    vec = vectorizer.transform([data])
    prediction = model.predict(vec)[0]

    return jsonify({
        "prediction": "Spam" if prediction == 1 else "Not Spam"
    })

if __name__ == "__main__":
    app.run(port=5000)