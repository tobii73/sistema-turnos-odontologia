import pytest


pytestmark = pytest.mark.integration


PATIENT = {
    "full_name": "Paciente Prueba",
    "email": "paciente@example.com",
    "password": "ClaveSegura123",
}


def test_patient_can_register_login_and_read_own_profile(client):
    register_response = client.post("/auth/register", json=PATIENT)
    assert register_response.status_code == 201
    assert register_response.json()["role"] == "patient"
    assert "password" not in register_response.json()

    login_response = client.post(
        "/auth/login",
        data={"username": PATIENT["email"], "password": PATIENT["password"]},
    )
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]
    refresh_token = login_response.json()["refresh_token"]

    profile_response = client.get(
        "/users/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert profile_response.status_code == 200
    assert profile_response.json()["email"] == PATIENT["email"]

    refresh_response = client.post(
        "/auth/refresh",
        json={"refresh_token": refresh_token},
    )
    assert refresh_response.status_code == 200
    assert refresh_response.json()["access_token"] != token

    wrong_token_response = client.post(
        "/auth/refresh",
        json={"refresh_token": token},
    )
    assert wrong_token_response.status_code == 401


def test_registration_rejects_a_duplicated_email(client):
    assert client.post("/auth/register", json=PATIENT).status_code == 201

    duplicate_response = client.post("/auth/register", json=PATIENT)

    assert duplicate_response.status_code == 409
