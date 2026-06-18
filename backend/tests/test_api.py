def create_product(client, sku="SKU-1", quantity=10, price="12.50"):
    response = client.post(
        "/products",
        json={
            "name": "Notebook",
            "sku": sku,
            "price": price,
            "quantity_in_stock": quantity,
        },
    )
    assert response.status_code == 201
    return response.json()


def create_customer(client, email="buyer@example.com"):
    response = client.post(
        "/customers",
        json={
            "full_name": "Sample Buyer",
            "email": email,
            "phone": "9999999999",
        },
    )
    assert response.status_code == 201
    return response.json()


def test_product_crud_and_validation(client):
    product = create_product(client)

    duplicate = client.post(
        "/products",
        json={
            "name": "Duplicate Notebook",
            "sku": "SKU-1",
            "price": "10.00",
            "quantity_in_stock": 3,
        },
    )
    assert duplicate.status_code == 409

    invalid = client.post(
        "/products",
        json={
            "name": "Invalid",
            "sku": "BAD-1",
            "price": "10.00",
            "quantity_in_stock": -1,
        },
    )
    assert invalid.status_code == 422

    updated = client.put(
        f"/products/{product['id']}",
        json={"price": "15.00", "quantity_in_stock": 8},
    )
    assert updated.status_code == 200
    assert updated.json()["price"] == "15.00"
    assert updated.json()["quantity_in_stock"] == 8

    fetched = client.get(f"/products/{product['id']}")
    assert fetched.status_code == 200
    assert fetched.json()["sku"] == "SKU-1"

    deleted = client.delete(f"/products/{product['id']}")
    assert deleted.status_code == 204

    missing = client.get(f"/products/{product['id']}")
    assert missing.status_code == 404


def test_customer_crud_and_unique_email(client):
    customer = create_customer(client)

    duplicate = client.post(
        "/customers",
        json={
            "full_name": "Duplicate Buyer",
            "email": "buyer@example.com",
            "phone": "8888888888",
        },
    )
    assert duplicate.status_code == 409

    fetched = client.get(f"/customers/{customer['id']}")
    assert fetched.status_code == 200
    assert fetched.json()["email"] == "buyer@example.com"

    deleted = client.delete(f"/customers/{customer['id']}")
    assert deleted.status_code == 204

    missing = client.get(f"/customers/{customer['id']}")
    assert missing.status_code == 404


def test_order_creation_calculates_total_and_reduces_stock(client):
    customer = create_customer(client)
    first_product = create_product(client, sku="SKU-1", quantity=10, price="12.50")
    second_product = create_product(client, sku="SKU-2", quantity=5, price="5.00")

    response = client.post(
        "/orders",
        json={
            "customer_id": customer["id"],
            "items": [
                {"product_id": first_product["id"], "quantity": 2},
                {"product_id": second_product["id"], "quantity": 3},
            ],
        },
    )

    assert response.status_code == 201
    order = response.json()
    assert order["total_amount"] == "40.00"
    assert len(order["items"]) == 2

    first_stock = client.get(f"/products/{first_product['id']}").json()
    second_stock = client.get(f"/products/{second_product['id']}").json()
    assert first_stock["quantity_in_stock"] == 8
    assert second_stock["quantity_in_stock"] == 2


def test_order_rejects_insufficient_inventory(client):
    customer = create_customer(client)
    product = create_product(client, quantity=1)

    response = client.post(
        "/orders",
        json={
            "customer_id": customer["id"],
            "items": [{"product_id": product["id"], "quantity": 2}],
        },
    )

    assert response.status_code == 409
    stock = client.get(f"/products/{product['id']}").json()
    assert stock["quantity_in_stock"] == 1


def test_order_delete_restores_stock(client):
    customer = create_customer(client)
    product = create_product(client, quantity=4)

    order = client.post(
        "/orders",
        json={
            "customer_id": customer["id"],
            "items": [{"product_id": product["id"], "quantity": 3}],
        },
    ).json()

    stock_after_order = client.get(f"/products/{product['id']}").json()
    assert stock_after_order["quantity_in_stock"] == 1

    deleted = client.delete(f"/orders/{order['id']}")
    assert deleted.status_code == 204

    stock_after_delete = client.get(f"/products/{product['id']}").json()
    assert stock_after_delete["quantity_in_stock"] == 4

