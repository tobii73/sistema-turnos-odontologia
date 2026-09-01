import pytest

from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_access_token,
    decode_refresh_token,
    hash_password,
    verify_password,
)


def test_password_is_hashed_and_can_be_verified():
    plain_password = "ClaveSegura123"
    hashed_password = hash_password(plain_password)

    assert hashed_password != plain_password
    assert verify_password(plain_password, hashed_password)
    assert not verify_password("ClaveIncorrecta123", hashed_password)


def test_access_token_preserves_the_user_id():
    token = create_access_token(user_id=42)

    assert decode_access_token(token) == 42


def test_refresh_token_preserves_the_user_id():
    token = create_refresh_token(user_id=42)

    assert decode_refresh_token(token) == 42


def test_tokens_cannot_be_used_for_the_wrong_purpose():
    access_token = create_access_token(user_id=42)
    refresh_token = create_refresh_token(user_id=42)

    with pytest.raises(ValueError):
        decode_refresh_token(access_token)
    with pytest.raises(ValueError):
        decode_access_token(refresh_token)


def test_each_created_token_is_unique():
    first_token = create_access_token(user_id=42)
    second_token = create_access_token(user_id=42)

    assert first_token != second_token
