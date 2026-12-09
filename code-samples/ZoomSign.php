<?php
// The Sign's data: one text column, saved by the API
#[Silverback\Publishable]
#[ApiResource]
#[ORM\Entity]
class Sign extends AbstractComponent
{
    use PublishableTrait;

    #[ORM\Column(type: 'text', nullable: true)]
    public ?string $text = null;
}
