…

#[Silverback\Publishable]
#[ApiResource(mercure: true)]
#[ORM\Entity]
class Sign extends AbstractComponent
{
    use PublishableTrait;

    #[ORM\Column(nullable: true)]
    #[Assert\Length(max: 255)]
    public ?string $title = null;
    …
}
