from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from models.product import Product
from schemas.product import ProductCreate, ProductUpdate


def create_product(db: Session, data: ProductCreate):
    existing_product = db.query(Product).filter(Product.sku == data.sku).first()

    if existing_product is not None:
        raise HTTPException(status_code=409, detail="A product with this SKU already exists")

    product = Product(
        category_id=data.category_id,
        sku=data.sku,
        product_name=data.product_name,
        unit=data.unit,
        minimum_quantity=data.minimum_quantity,
        expected_shelf_life_days=data.expected_shelf_life_days,
        is_active=True,
    )

    try:
        db.add(product)
        db.commit()
        db.refresh(product)

    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Product could not be created")

    return product

def update_product(db: Session, product_id: int, data: ProductUpdate):
    product = db.query(Product).filter(Product.product_id == product_id).first()

    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    if data.sku is not None and data.sku != product.sku:
        existing_product = db.query(Product).filter(Product.sku == data.sku).first()

        if existing_product is not None:
            raise HTTPException(status_code=409, detail="A product with this SKU already exists")

    updates = data.model_dump(exclude_none=True)

    for field, value in updates.items():
        setattr(product, field, value)

    try:
        db.commit()
        db.refresh(product)

    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Product could not be updated")

    return product

def deactivate_product(db: Session, product_id: int):
    product = db.query(Product).filter(Product.product_id == product_id).first()

    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    if not product.is_active:
        raise HTTPException(status_code=409, detail="Product is already inactive")

    product.is_active = False

    db.commit()
    db.refresh(product)

    return product

def reactivate_product(db: Session, product_id: int):
    product = db.query(Product).filter(Product.product_id == product_id).first()

    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    if product.is_active:
        raise HTTPException(status_code=409, detail="Product is already active")

    product.is_active = True

    db.commit()
    db.refresh(product)

    return product

def search_products(db: Session, query: str):
    return (
        db.query(Product)
        .filter(Product.product_name.ilike(f"%{query}%"), Product.is_active.is_(True))
        .order_by(Product.product_name)
        .all()
    )