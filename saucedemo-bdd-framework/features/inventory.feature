@inventory
Feature: Product catalogue
  As a shopper
  I want to browse, sort and inspect products
  So that I can find what I want to buy

  Background:
    Given I am logged in as "standard_user"

  @smoke
  Scenario: The catalogue lists all products
    Then I should see 6 products

  Scenario Outline: Products can be sorted
    When I sort the products by "<sort option>"
    Then the first product should be "<first>" and the last should be "<last>"

    Examples:
      | sort option         | first                             | last                              |
      | Name (A to Z)       | Sauce Labs Backpack               | Test.allTheThings() T-Shirt (Red) |
      | Name (Z to A)       | Test.allTheThings() T-Shirt (Red) | Sauce Labs Backpack               |
      | Price (low to high) | Sauce Labs Onesie                 | Sauce Labs Fleece Jacket          |
      | Price (high to low) | Sauce Labs Fleece Jacket          | Sauce Labs Onesie                 |

  Scenario Outline: Price sorting orders the actual prices
    When I sort the products by "<sort option>"
    Then the product prices should be in <order> order

    Examples:
      | sort option         | order      |
      | Price (low to high) | ascending  |
      | Price (high to low) | descending |

  Scenario: A product can be found and opened from the catalogue
    When I open the details of "Sauce Labs Bike Light"
    Then I should see the product details for "Sauce Labs Bike Light"

  Scenario: Adding products updates the cart badge
    When I add these products to the cart:
      | product                 |
      | Sauce Labs Backpack     |
      | Sauce Labs Bike Light   |
      | Sauce Labs Onesie       |
    Then the cart badge should show 3

  Scenario: Removing the only product empties the cart
    When I add "Sauce Labs Backpack" to the cart
    And I remove "Sauce Labs Backpack" from the cart
    Then the cart badge should not be shown

  Scenario: The cart page shows the products that were added
    When I add these products to the cart:
      | product                  |
      | Sauce Labs Fleece Jacket |
      | Sauce Labs Bolt T-Shirt  |
    And I open the cart
    Then the cart should contain:
      | product                  |
      | Sauce Labs Fleece Jacket |
      | Sauce Labs Bolt T-Shirt  |
