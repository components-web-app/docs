<?php
// Page data: one product. The product page template shows every product
#[ApiResource]
#[ORM\Entity]
class ProductData extends AbstractPageData
{
    #[ORM\Column(type: 'text', nullable: true)]
    public ?string $name = null;

    #[ORM\Column(type: 'text', nullable: true)]
    public ?string $description = null;

    // Linked to a position in the template's "signs" group
    #[ORM\ManyToOne]
    public ?Sign $banner = null;
}
