from __future__ import annotations

from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.exceptions import BadRequestError, ConflictError, NotFoundError
from app.models import Customer, Order, OrderItem, Product
from app.schemas import OrderCreate


class OrderService:
    def __init__(self, db: Session):
        self.db = db

    def create(self, payload: OrderCreate) -> Order:
        customer = self.db.get(Customer, payload.customer_id)
        if not customer:
            raise NotFoundError("Customer not found.")

        requested_quantities = self._merge_quantities(payload)
        products = self._get_locked_products(list(requested_quantities.keys()))

        missing_product_ids = set(requested_quantities) - {product.id for product in products}
        if missing_product_ids:
            raise NotFoundError("Product not found.")

        total_amount = Decimal("0.00")
        order_items: list[OrderItem] = []

        for product in products:
            quantity = requested_quantities[product.id]
            if product.quantity_in_stock < quantity:
                raise ConflictError(f"Insufficient inventory for product {product.sku}.")

            line_total = product.price * quantity
            total_amount += line_total
            product.quantity_in_stock -= quantity
            order_items.append(
                OrderItem(
                    product_id=product.id,
                    quantity=quantity,
                    unit_price=product.price,
                    line_total=line_total,
                )
            )

        order = Order(customer_id=customer.id, total_amount=total_amount, items=order_items)
        self.db.add(order)
        self.db.commit()
        self.db.refresh(order)
        return order

    def list(self) -> list[Order]:
        return list(self.db.scalars(select(Order).order_by(Order.id)).all())

    def get(self, order_id: int) -> Order:
        order = self.db.get(Order, order_id)
        if not order:
            raise NotFoundError("Order not found.")
        return order

    def delete(self, order_id: int) -> None:
        order = self.get(order_id)
        for item in order.items:
            item.product.quantity_in_stock += item.quantity
        self.db.delete(order)
        self.db.commit()

    def _merge_quantities(self, payload: OrderCreate) -> dict[int, int]:
        quantities: dict[int, int] = {}
        for item in payload.items:
            quantities[item.product_id] = quantities.get(item.product_id, 0) + item.quantity
        if not quantities:
            raise BadRequestError("Order must include at least one product.")
        return quantities

    def _get_locked_products(self, product_ids: list[int]) -> list[Product]:
        statement = select(Product).where(Product.id.in_(product_ids)).with_for_update()
        return list(self.db.scalars(statement).all())

