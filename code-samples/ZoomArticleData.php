<?php
// Page data: one article. A page template shows every article
#[ApiResource]
#[ORM\Entity]
class ArticleData extends AbstractPageData
{
    #[ORM\Column(type: 'text', nullable: true)]
    public ?string $body = null;

    #[ORM\ManyToOne]
    public ?Sign $banner = null;
}
