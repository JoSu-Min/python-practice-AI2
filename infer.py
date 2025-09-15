import argparse
from transformers import pipeline

def main():
    parser = argparse.ArgumentParser(description="Sequence Classification Inference Script")
    parser.add_argument("--model", type=str, required=True, help="허깅페이스 모델 경로 또는 이름")
    parser.add_argument("--text", type=str, required=True, help="분류할 입력 문장")
    args = parser.parse_args()

    classifier = pipeline("text-classification", model=args.model)
    result = classifier(args.text)
    print(result)

if __name__ == "__main__":
    main()
