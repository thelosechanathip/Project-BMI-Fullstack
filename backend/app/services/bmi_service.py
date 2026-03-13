"""
BMI Service — Pure stateless business logic for BMI calculation.
No database dependencies. Easily unit-testable.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class BMIResult:
    bmi: float
    bmi_category: str
    interpretation: str


def _get_category(bmi: float) -> tuple[str, str]:
    """
    Returns (category_key, interpretation) based on BMI value.
    Thresholds follow WHO/Thai-adapted standards per system spec.
    """
    if bmi < 18.5:
        return "Underweight", "น้ำหนักน้อยกว่าเกณฑ์"
    elif bmi < 23.0:
        return "Normal", "น้ำหนักปกติ"
    elif bmi < 25.0:
        return "Overweight", "น้ำหนักเกิน"
    elif bmi < 30.0:
        return "Obese Level 1", "อ้วนระดับ 1"
    else:
        return "Obese Level 2", "อ้วนระดับ 2"


def calculate_bmi(weight: float, height: float) -> BMIResult:
    """
    Calculate BMI and return result with category and interpretation.

    Args:
        weight: Weight in kilograms (kg)
        height: Height in centimeters (cm)

    Returns:
        BMIResult with rounded bmi, category string, and Thai interpretation.

    Raises:
        ValueError: If weight or height are not positive.
    """
    if weight <= 0:
        raise ValueError("Weight must be greater than 0")
    if height <= 0:
        raise ValueError("Height must be greater than 0")

    height_m = height / 100.0
    bmi = weight / (height_m ** 2)
    bmi_rounded = round(bmi, 2)
    category, interpretation = _get_category(bmi_rounded)

    return BMIResult(
        bmi=bmi_rounded,
        bmi_category=category,
        interpretation=interpretation,
    )
