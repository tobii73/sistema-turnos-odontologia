from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_preflight_allows_the_react_development_origin():
    response = client.options(
        "/auth/login",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "authorization,content-type",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert "authorization" in response.headers["access-control-allow-headers"].lower()


def test_preflight_rejects_an_unknown_origin():
    response = client.options(
        "/auth/login",
        headers={
            "Origin": "https://sitio-desconocido.example",
            "Access-Control-Request-Method": "POST",
        },
    )

    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers
