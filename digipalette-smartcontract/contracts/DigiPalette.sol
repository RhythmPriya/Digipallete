// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DigiPalette {
    struct Artwork {
        string title;
        string imageUrl;
        uint256 price;
        address owner;
        bool sold;
    }

    Artwork[] public artworks;
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    function addArtwork(string memory _title, string memory _imageUrl, uint256 _price) public {
        artworks.push(Artwork({
            title: _title,
            imageUrl: _imageUrl,
            price: _price,
            owner: msg.sender,
            sold: false
        }));
    }

    function getAllArtworks() public view returns (Artwork[] memory) {
        return artworks;
    }

    function buyArtwork(uint256 _id) public payable {
        Artwork storage art = artworks[_id];
        require(!art.sold, "Already sold");
        require(msg.value >= art.price, "Not enough ETH");

        art.sold = true;
        art.owner = msg.sender;

        payable(owner).transfer(art.price); // Sends ETH to the original artist (owner)
    }
}

