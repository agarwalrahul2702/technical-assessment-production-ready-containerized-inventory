from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.exceptions import ConflictError, NotFoundError
from app.models import Customer
from app.schemas import CustomerCreate


class CustomerService:
    def __init__(self, db: Session):
        self.db = db

    def create(self, payload: CustomerCreate) -> Customer:
        email = payload.email.lower()
        if self.db.scalar(select(Customer).where(Customer.email == email)):
            raise ConflictError("Customer email already exists.")

        customer = Customer(
            full_name=payload.full_name,
            email=email,
            phone=payload.phone,
        )
        self.db.add(customer)
        return self._commit(customer, "Customer email already exists.")

    def list(self) -> list[Customer]:
        return list(self.db.scalars(select(Customer).order_by(Customer.id)).all())

    def get(self, customer_id: int) -> Customer:
        customer = self.db.get(Customer, customer_id)
        if not customer:
            raise NotFoundError("Customer not found.")
        return customer

    def delete(self, customer_id: int) -> None:
        customer = self.get(customer_id)
        self.db.delete(customer)
        try:
            self.db.commit()
        except IntegrityError as exc:
            self.db.rollback()
            raise ConflictError("Customer cannot be deleted because they have orders.") from exc

    def _commit(self, customer: Customer, conflict_message: str) -> Customer:
        try:
            self.db.commit()
            self.db.refresh(customer)
            return customer
        except IntegrityError as exc:
            self.db.rollback()
            raise ConflictError(conflict_message) from exc

