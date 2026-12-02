import re
from urllib.parse import urlparse
from rest_framework import serializers

_DANGEROUS_TAG_BLOCK_RE = re.compile(
    r"<\s*(script|iframe|object|embed|style|svg|math|form|base)\b[^>]*>.*?<\s*/\s*\1\s*>",
    re.IGNORECASE | re.DOTALL,
)
_DANGEROUS_SINGLE_TAG_RE = re.compile(
    r"<\s*/?\s*(script|iframe|object|embed|style|link|meta|base|svg|form|input|button)\b[^>]*>",
    re.IGNORECASE | re.DOTALL,
)
_EVENT_HANDLER_RE = re.compile(
    r"\bon[a-z]+\s*=\s*(?:\"[^\"]*\"|'[^']*'|[^\s>]+)",
    re.IGNORECASE,
)
_DANGEROUS_URI_RE = re.compile(
    r"(?:javascript|vbscript|data\s*:\s*text/html)\s*:",
    re.IGNORECASE,
)
_LINK_KEY_RE = re.compile(r"(?:^|_)(url|link|href|destination)$", re.IGNORECASE)


def sanitize_rich_text(value: str) -> str:
    """
    Strip executable HTML tags, inline event handlers, and scriptable URI schemes
    while preserving plain prose and Markdown content.
    """
    if not isinstance(value, str):
        return value
    cleaned = _DANGEROUS_TAG_BLOCK_RE.sub("", value)
    cleaned = _DANGEROUS_SINGLE_TAG_RE.sub("", cleaned)
    cleaned = _EVENT_HANDLER_RE.sub("", cleaned)
    cleaned = _DANGEROUS_URI_RE.sub("", cleaned)
    return cleaned


def validate_safe_link(value: str, field_name: str = "url") -> str:
    """
    Validate URLs and internal paths cleanly, permitting relative paths (/ or #),
    http(s), and mailto while rejecting scriptable/unsafe schemes.
    """
    if value is None:
        return ""
    if not isinstance(value, str):
        raise serializers.ValidationError({field_name: "Must be a valid string URL or path."})

    trimmed = value.strip()
    if not trimmed:
        return ""

    lower = trimmed.lower().replace(" ", "")
    if lower.startswith(("javascript:", "vbscript:", "data:")):
        raise serializers.ValidationError(
            {field_name: "Unsupported or unsafe URL scheme."}
        )

    if trimmed.startswith(("/", "#")):
        return trimmed

    parsed = urlparse(trimmed)
    if parsed.scheme.lower() in {"http", "https"}:
        if not parsed.netloc:
            raise serializers.ValidationError({field_name: "URL must include a valid host."})
        return trimmed
    if parsed.scheme.lower() == "mailto":
        if not parsed.path or "@" not in parsed.path:
            raise serializers.ValidationError({field_name: "Invalid mailto address."})
        return trimmed

    raise serializers.ValidationError(
        {field_name: "URL must begin with https://, http://, /, #, or mailto:."}
    )


def sanitize_json_payload(data, key_hint: str = "", depth: int = 0):
    """
    Recursively sanitize string entries and validate URL fields inside CMS JSON payloads.
    """
    if depth > 8:
        raise serializers.ValidationError("Nested configuration exceeds maximum depth.")

    if isinstance(data, dict):
        sanitized = {}
        for k, v in data.items():
            key_str = str(k)
            sanitized[key_str] = sanitize_json_payload(v, key_hint=key_str, depth=depth + 1)
        return sanitized

    if isinstance(data, list):
        return [
            sanitize_json_payload(item, key_hint=key_hint, depth=depth + 1)
            for item in data
        ]

    if isinstance(data, str):
        if _LINK_KEY_RE.search(key_hint):
            return validate_safe_link(data, field_name=key_hint or "url")
        return sanitize_rich_text(data)

    return data
