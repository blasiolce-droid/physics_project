#!/usr/bin/env python3

import sys
import math

def dialate_time(percent_of_c: float, years_traveled: int) -> float:
    """
    Calculate the time dilation experienced by a traveler moving at a certain percentage of the speed of light for a given number of years.

    Parameters:
    percent_of_c (float): The speed of the traveler as a percentage of the speed of light (0 < percent_of_c < 100).
    years_traveled (int): The number of years the traveler experiences.

    Returns:
    float: The time dilation factor, which is the ratio of time experienced by an observer at rest to the time experienced by the traveler.
    """
    
    # Convert percentage to a decimal
    v = percent_of_c / 100.0
    
    # Ensure that the speed is less than the speed of light
    if v >= 1.0:
        raise ValueError("Speed must be less than the speed of light.")
    
    # Calculate the Lorentz factor (gamma)
    gamma = 1 / math.sqrt(1 - v**2)
    
    # Calculate the time dilation
    dilated_time = years_traveled * gamma
    
    return dilated_time


# -----------------------------------------------------------------------------
# Main Logic
# -----------------------------------------------------------------------------

def main() -> int:
    
    print(dialate_time(50.0, 1))
    
    return 0


# -----------------------------------------------------------------------------
# Entry Point
# -----------------------------------------------------------------------------

if __name__ == "__main__":
    main()

