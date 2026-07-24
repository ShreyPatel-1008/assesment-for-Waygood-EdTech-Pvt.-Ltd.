def uppercase(input_text: str) -> str:
    return input_text.upper()

def lowercase(input_text: str) -> str:
    return input_text.lower()

def reverse(input_text: str) -> str:
    return input_text[::-1]

def word_count(input_text: str) -> int:
    # Splitting by whitespace to get count of words
    return len(input_text.split())
