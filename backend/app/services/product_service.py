from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.exceptions import ConflictError, NotFoundError
from app.models import Product
from app.schemas import ProductCreate, ProductUpdate


class ProductService:
    def __init__(self, db: Session):
        self.db = db

    def create(self, payload: ProductCreate) -> Product:
        if self.db.scalar(select(Product).where(Product.sku == payload.sku)):
            raise ConflictError("Product SKU already exists.")

        product = Product(**payload.model_dump())
        self.db.add(product)
        return self._commit(product, "Product SKU already exists.")

    def list(self) -> list[Product]:
        return list(self.db.scalars(select(Product).order_by(Product.id)).all())

    def get(self, product_id: int) -> Product:
        product = self.db.get(Product, product_id)
        if not product:
            raise NotFoundError("Product not found.")
        return product

    def update(self, product_id: int, payload: ProductUpdate) -> Product:
        product = self.get(product_id)
        updates = payload.model_dump(exclude_unset=True)

        if "sku" in updates and updates["sku"] != product.sku:
            existing = self.db.scalar(select(Product).where(Product.sku == updates["sku"]))
            if existing:
                raise ConflictError("Product SKU already exists.")

        for field, value in updates.items():
            setattr(product, field, value)

        return self._commit(product, "Product SKU already exists.")

    def delete(self, product_id: int) -> None:
        product = self.get(product_id)
        self.db.delete(product)
        try:
            self.db.commit()
        except IntegrityError as exc:
            self.db.rollback()
            raise ConflictError("Product cannot be deleted because it is used by an order.") from exc

    def _commit(self, product: Product, conflict_message: str) -> Product:
        try:
            self.db.commit()
            self.db.refresh(product)
            return product
        except IntegrityError as exc:
            self.db.rollback()
            raise ConflictError(conflict_message) from exc

