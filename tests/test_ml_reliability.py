"""Focused unit coverage for emotion inference input handling."""

import pytest
import torch

from src.inference.model_loader import EmotionClassifier


class FakeTokenizer:
    def __call__(self, texts, **kwargs):
        if isinstance(texts, str):
            texts = [texts]
        count = len(texts)
        return {
            "input_ids": torch.ones((count, 4), dtype=torch.long),
            "attention_mask": torch.ones((count, 4), dtype=torch.long),
        }


class FakeModel:
    def __call__(self, **kwargs):
        logits = torch.tensor([[0.0, 4.0, 0.0, 0.0, 0.0, 0.0]] * kwargs["input_ids"].shape[0])
        return type("Output", (), {"logits": logits})()


def classifier():
    model = EmotionClassifier.__new__(EmotionClassifier)
    model.device = torch.device("cpu")
    model.tokenizer = FakeTokenizer()
    model.model = FakeModel()
    model.idx_to_emotion = {0: "joy", 1: "sadness", 2: "anger", 3: "fear", 4: "disgust", 5: "surprise"}
    return model


def test_predict_returns_normalized_probabilities():
    result = classifier().predict("I feel low", return_probs=True)
    assert result["emotion"] == "sadness"
    assert result["confidence"] == pytest.approx(result["probabilities"]["sadness"])
    assert sum(result["probabilities"].values()) == pytest.approx(1.0)


def test_predict_rejects_empty_text_and_invalid_max_length():
    model = classifier()
    with pytest.raises(ValueError, match="non-empty"):
        model.predict("  ")
    with pytest.raises(ValueError, match="max_length"):
        model.predict("hello", max_length=0)


def test_batch_empty_is_safe_and_invalid_items_fail_fast():
    model = classifier()
    assert model.predict_batch([]) == []
    with pytest.raises(ValueError, match="non-empty"):
        model.predict_batch(["valid text", " "])
    assert len(model.predict_batch(["one thought", "another thought"])) == 2
