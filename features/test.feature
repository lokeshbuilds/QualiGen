
Feature: Product Browsing and Shopping Cart

  Scenario: User adds a product to cart from a quick view popup
    Given I am on the Snapdeal homepage
    When I click on "Men's Fashion"
    And I click on "T-Shirts & Polos"
    And I click the "Quick View" button for the "TREND SKY Pack of" product
    Then a product quick view popup should appear
    When in the quick view popup, I click the "Add to Cart" button
    And I close the quick view popup
    Then the product "TREND SKY Pack of" should be added to my shopping cart
